// Hank's Viotin firmware for ESP32-S3-DevKitC-1.
//
// Piezo ADC: GPIO4 (ADC1 channel 3), after the preamp in docs/WIRING.md.
// WS2812B data: GPIO16, through a 74AHCT125 level shifter.
// Battery sense is off until a divider is wired to GPIO11 (ADC2). Set
// VIOTIN_HAS_BATTERY to 1 when that wire exists. ADC1 stays on the piezo
// because the continuous ADC and a one-shot read cannot share a unit.

#include <Arduino.h>
#include <Adafruit_NeoPixel.h>
#include <NimBLEDevice.h>

#include "esp_adc/adc_continuous.h"
#include "soc/soc_caps.h"

#include "ble_proto.h"
#include "led_map.h"
#include "notes.h"
#include "viotin_config.h"
#include "yin.h"

namespace {

constexpr int kLedGpio = 16;
constexpr int kAdcGpio = 4;
constexpr adc_channel_t kAdcChannel = ADC_CHANNEL_3;
constexpr int kBatteryGpio = 11;

// Set to 1 after a 100k/100k divider from a LiPo is wired to GPIO11 (ADC2).
#ifndef VIOTIN_HAS_BATTERY
#define VIOTIN_HAS_BATTERY 0
#endif

constexpr int kLedCount = VIOTIN_STRING_COUNT * VIOTIN_SEMITONES_PER_STRING;

Adafruit_NeoPixel g_strip(kLedCount, kLedGpio, NEO_GRB + NEO_KHZ800);

adc_continuous_handle_t g_adc = nullptr;
float g_ring[VIOTIN_WINDOW_SAMPLES];
float g_window[VIOTIN_WINDOW_SAMPLES];
uint32_t g_ring_write = 0;
uint32_t g_ring_filled = 0;
uint32_t g_samples_since_hop = 0;

portMUX_TYPE g_cmd_mux = portMUX_INITIALIZER_UNLOCKED;
uint8_t g_cmd_bytes[VIOTIN_LED_BYTES];
volatile bool g_cmd_pending = false;

LedCommandIn g_command = {};
ViotinMap g_map = {};
int g_shown_index = -1;
uint32_t g_shown_color = 0;
bool g_shown_lit = false;

NimBLECharacteristic *g_pitch_char = nullptr;
NimBLECharacteristic *g_info_char = nullptr;
NimBLEServer *g_server = nullptr;
uint16_t g_sequence = 0;
uint32_t g_last_notify_ms = 0;
uint32_t g_last_log_ms = 0;

void push_sample(float sample) {
    g_ring[g_ring_write] = sample;
    g_ring_write = (g_ring_write + 1) % VIOTIN_WINDOW_SAMPLES;
    if (g_ring_filled < VIOTIN_WINDOW_SAMPLES) g_ring_filled++;
    g_samples_since_hop++;
}

void copy_window() {
    uint32_t start = g_ring_filled < VIOTIN_WINDOW_SAMPLES ? 0 : g_ring_write;
    for (int i = 0; i < VIOTIN_WINDOW_SAMPLES; i++) {
        g_window[i] = g_ring[(start + i) % VIOTIN_WINDOW_SAMPLES];
    }
}

int pitch_flags(int valid, int cents) {
    if (!valid) return 0;
    int flags = 0x01;
    if (cents <= VIOTIN_IN_TUNE_CENTS && cents >= -VIOTIN_IN_TUNE_CENTS) flags |= 0x02;
    else if (cents < 0) flags |= 0x04;
    else flags |= 0x08;
    return flags;
}

void paint_led(const LedLight &light) {
    uint32_t color = g_strip.Color(light.r, light.g, light.b);
    if (light.lit == g_shown_lit && light.index == g_shown_index && color == g_shown_color) return;
    g_strip.clear();
    if (light.lit && light.index >= 0 && light.index < kLedCount) {
        g_strip.setPixelColor(light.index, color);
    }
    g_strip.show();
    g_shown_lit = light.lit;
    g_shown_index = light.index;
    g_shown_color = color;
}

void publish_pitch(const YinResult &detected, const NoteName &note, int string_index) {
    BlePitch pitch = {};
    pitch.valid = detected.valid ? 1 : 0;
    pitch.midi = note.midi;
    pitch.cents = note.cents;
    int confidence = (int)lroundf(detected.confidence * 100.0f);
    if (confidence < 0) confidence = 0;
    if (confidence > 100) confidence = 100;
    pitch.confidence = confidence;
    pitch.frequency_hz = detected.valid ? detected.frequency_hz : 0.0f;
    pitch.string_index = detected.valid ? string_index : 255;
    pitch.flags = pitch_flags(detected.valid, note.cents);
    pitch.sequence = g_sequence++;
    if (detected.valid) {
        strncpy(pitch.note, note.name, sizeof(pitch.note) - 1);
    }

    uint8_t payload[VIOTIN_PITCH_BYTES];
    ble_pack_pitch(payload, &pitch);
    if (!g_pitch_char) return;
    g_pitch_char->setValue(payload, VIOTIN_PITCH_BYTES);
    if (g_server && g_server->getConnectedCount() > 0) {
        g_pitch_char->notify(payload, VIOTIN_PITCH_BYTES);
    }
}

void analyze() {
    copy_window();
    g_samples_since_hop = 0;
    YinResult detected = yin_detect(g_window, VIOTIN_WINDOW_SAMPLES, (float)VIOTIN_SAMPLE_RATE_HZ);
    NoteName note = {};
    int string_index = 255;
    int semitone = 255;
    if (detected.valid) {
        note_from_hz(detected.frequency_hz, &note);
        if (!viotin_place(note.midi, &string_index, &semitone)) {
            detected.valid = 0;
            string_index = 255;
        }
    }

    PlayedPitch played = {};
    played.valid = detected.valid ? 1 : 0;
    played.midi = note.midi;
    played.cents = note.cents;
    LedLight light = {};
    viotin_led_decision(&g_map, &played, &g_command, &light);
    paint_led(light);

    uint32_t now = millis();
    if (now - g_last_notify_ms >= VIOTIN_BLE_NOTIFY_MS) {
        g_last_notify_ms = now;
        publish_pitch(detected, note, string_index);
    }
    if (now - g_last_log_ms >= 250) {
        g_last_log_ms = now;
        if (detected.valid) {
            Serial.printf(
                "%s  %.1f Hz  %+d cents  conf %d  string %d fret %d  led %d\n",
                note.name,
                detected.frequency_hz,
                note.cents,
                (int)lroundf(detected.confidence * 100.0f),
                string_index,
                semitone,
                light.lit ? light.index : -1);
        }
    }
}

void consume_adc(const uint8_t *data, uint32_t length) {
    for (uint32_t offset = 0; offset + sizeof(adc_digi_output_data_t) <= length;
         offset += sizeof(adc_digi_output_data_t)) {
        adc_digi_output_data_t sample = {};
        memcpy(&sample, data + offset, sizeof(sample));
        if (sample.type2.channel != kAdcChannel) continue;
        float centered = ((int)sample.type2.data - 2048) / 2048.0f;
        push_sample(centered);
    }
}

void drain_adc() {
    if (!g_adc) return;
    uint8_t buffer[512];
    while (true) {
        uint32_t got = 0;
        esp_err_t err = adc_continuous_read(g_adc, buffer, sizeof(buffer), &got, 0);
        if (err != ESP_OK || got == 0) break;
        consume_adc(buffer, got);
        if (g_ring_filled >= VIOTIN_WINDOW_SAMPLES && g_samples_since_hop >= VIOTIN_HOP_SAMPLES) {
            analyze();
        }
    }
}

bool start_adc() {
    // ADC_ATTEN_DB_12 is the 12 dB range (about 0–3.3 V on this silicon).
    // It is an enum value, not a preprocessor macro.
    const adc_atten_t atten = ADC_ATTEN_DB_12;
    adc_continuous_handle_cfg_t handle_cfg = {};
    handle_cfg.max_store_buf_size = 4096;
    handle_cfg.conv_frame_size = 256;
    if (adc_continuous_new_handle(&handle_cfg, &g_adc) != ESP_OK) {
        g_adc = nullptr;
        return false;
    }

    adc_digi_pattern_config_t pattern = {};
    pattern.atten = atten;
    pattern.channel = kAdcChannel;
    pattern.unit = ADC_UNIT_1;
    pattern.bit_width = ADC_BITWIDTH_12;

    adc_continuous_config_t dig_cfg = {};
    dig_cfg.sample_freq_hz = VIOTIN_SAMPLE_RATE_HZ;
    dig_cfg.conv_mode = ADC_CONV_SINGLE_UNIT_1;
    dig_cfg.format = ADC_DIGI_OUTPUT_FORMAT_TYPE2;
    dig_cfg.pattern_num = 1;
    dig_cfg.adc_pattern = &pattern;
    if (adc_continuous_config(g_adc, &dig_cfg) != ESP_OK) return false;
    if (adc_continuous_start(g_adc) != ESP_OK) return false;
    (void)kAdcGpio;
    return true;
}

void apply_led_command(const uint8_t *bytes) {
    BleLedCommand decoded = {};
    if (!ble_unpack_led(bytes, VIOTIN_LED_BYTES, &decoded)) return;
    g_command.mode = decoded.mode;
    g_command.midi = decoded.midi;
    g_command.string_index = decoded.string_index;
    g_command.semitone = decoded.semitone;
    g_command.r = decoded.r;
    g_command.g = decoded.g;
    g_command.b = decoded.b;
    g_command.flags = decoded.flags;
    Serial.printf("LED mode %d note %s midi %d string %d fret %d\n",
        decoded.mode, decoded.note, decoded.midi, decoded.string_index, decoded.semitone);
}

void poll_led_command() {
    if (!g_cmd_pending) return;
    uint8_t local[VIOTIN_LED_BYTES];
    portENTER_CRITICAL(&g_cmd_mux);
    memcpy(local, g_cmd_bytes, VIOTIN_LED_BYTES);
    g_cmd_pending = false;
    portEXIT_CRITICAL(&g_cmd_mux);
    apply_led_command(local);
}

class LedCallbacks : public NimBLECharacteristicCallbacks {
    void onWrite(NimBLECharacteristic *characteristic, NimBLEConnInfo &connInfo) override {
        (void)connInfo;
        NimBLEAttValue value = characteristic->getValue();
        if (value.size() < VIOTIN_LED_BYTES) return;
        portENTER_CRITICAL(&g_cmd_mux);
        memcpy(g_cmd_bytes, value.data(), VIOTIN_LED_BYTES);
        g_cmd_pending = true;
        portEXIT_CRITICAL(&g_cmd_mux);
    }
};

class ServerCallbacks : public NimBLEServerCallbacks {
    void onDisconnect(NimBLEServer *server, NimBLEConnInfo &connInfo, int reason) override {
        (void)server;
        (void)connInfo;
        (void)reason;
        NimBLEDevice::startAdvertising();
    }
};

LedCallbacks g_led_callbacks;
ServerCallbacks g_server_callbacks;

void start_ble() {
    NimBLEDevice::init(VIOTIN_DEVICE_NAME);
    NimBLEDevice::setPower(9);
    g_server = NimBLEDevice::createServer();
    g_server->setCallbacks(&g_server_callbacks);

    NimBLEService *service = g_server->createService(VIOTIN_SERVICE_UUID);
    g_pitch_char = service->createCharacteristic(
        VIOTIN_PITCH_UUID,
        NIMBLE_PROPERTY::READ | NIMBLE_PROPERTY::NOTIFY);
    NimBLECharacteristic *led = service->createCharacteristic(
        VIOTIN_LED_UUID,
        NIMBLE_PROPERTY::WRITE | NIMBLE_PROPERTY::WRITE_NR);
    led->setCallbacks(&g_led_callbacks);
    g_info_char = service->createCharacteristic(
        VIOTIN_INFO_UUID,
        NIMBLE_PROPERTY::READ);

    BleDeviceInfo info = {};
    info.battery_percent = 255;
    info.battery_mv = 0;
    strncpy(info.firmware, VIOTIN_FIRMWARE_VERSION, sizeof(info.firmware) - 1);
    info.string_count = g_map.string_count;
    info.semitones_per_string = g_map.semitones_per_string;
    info.string_length_mm = (int)g_map.string_length_mm;
    info.led_order = g_map.order;
    info.led_count = viotin_led_count(&g_map);
#if VIOTIN_HAS_BATTERY
    // The continuous reader owns ADC1. A battery divider has to use ADC2.
    int millivolts = analogReadMilliVolts(kBatteryGpio) * 2;
    info.battery_mv = millivolts;
    int percent = (millivolts - 3300) * 100 / (4200 - 3300);
    if (percent < 0) percent = 0;
    if (percent > 100) percent = 100;
    info.battery_percent = percent;
#else
    (void)kBatteryGpio;
#endif
    uint8_t info_bytes[VIOTIN_INFO_BYTES];
    ble_pack_info(info_bytes, &info);
    g_info_char->setValue(info_bytes, VIOTIN_INFO_BYTES);

#if VIOTIN_HAS_BATTERY
    NimBLEService *battery = g_server->createService(NimBLEUUID((uint16_t)0x180F));
    NimBLECharacteristic *level = battery->createCharacteristic(
        NimBLEUUID((uint16_t)0x2A19),
        NIMBLE_PROPERTY::READ);
    uint8_t percent = (uint8_t)info.battery_percent;
    level->setValue(&percent, 1);
    battery->start();
#endif

    g_server->start();

    NimBLEAdvertising *advertising = NimBLEDevice::getAdvertising();
    advertising->addServiceUUID(VIOTIN_SERVICE_UUID);
    advertising->setName(VIOTIN_DEVICE_NAME);
    advertising->enableScanResponse(true);
    advertising->start();
}

}  // namespace

void setup() {
    Serial.begin(115200);
    delay(200);
    Serial.println("Hank's Viotin  " VIOTIN_FIRMWARE_VERSION);
    Serial.println("ESP32-S3  piezo GPIO4  LEDs GPIO16  BLE name: Hank's Viotin");

    g_map = viotin_default_map();
    g_command.mode = VIOTIN_MODE_TUNE;
    g_command.string_index = 255;
    g_command.semitone = 255;

    g_strip.begin();
    g_strip.setBrightness(64);
    g_strip.clear();
    g_strip.show();

    if (!start_adc()) {
        Serial.println("ADC did not start. BLE and LED commands still run.");
    } else {
        Serial.printf("ADC %d Hz on GPIO%d\n", VIOTIN_SAMPLE_RATE_HZ, kAdcGpio);
    }
    start_ble();
    Serial.println("Advertising.");
}

void loop() {
    poll_led_command();
    drain_adc();
    delay(1);
}
