#include "ble_proto.h"
#include "viotin_config.h"

#include <stdio.h>
#include <string.h>

static int g_failed = 0;

static void expect(int cond, const char *message) {
    if (cond) return;
    fprintf(stderr, "FAIL %s\n", message);
    g_failed = 1;
}

static void expect_bytes(const uint8_t *actual, const uint8_t *expected, int n, const char *message) {
    if (memcmp(actual, expected, (size_t)n) == 0) return;
    fprintf(stderr, "FAIL %s\n  actual  ", message);
    for (int i = 0; i < n; i++) fprintf(stderr, "%02x", actual[i]);
    fprintf(stderr, "\n  expected");
    for (int i = 0; i < n; i++) fprintf(stderr, "%02x", expected[i]);
    fprintf(stderr, "\n");
    g_failed = 1;
}

int main(void) {
    BlePitch pitch;
    memset(&pitch, 0, sizeof(pitch));
    pitch.midi = 69;
    pitch.cents = 0;
    pitch.confidence = 90;
    pitch.frequency_hz = 440.0f;
    pitch.string_index = 2;
    pitch.flags = 0x03;
    pitch.sequence = 7;
    pitch.valid = 1;
    memcpy(pitch.note, "A4", 3);

    uint8_t packed[VIOTIN_PITCH_BYTES];
    ble_pack_pitch(packed, &pitch);

    // Frozen vector shared with client/src/viotin/protocol.test.js.
    // 440.0f little-endian is 00 00 dc 43.
    const uint8_t expected_pitch[VIOTIN_PITCH_BYTES] = {
        0x01, 0x45, 0x00, 0x5a, 0x00, 0x00, 0xdc, 0x43,
        0x02, 0x03, 'A', '4', 0x00, 0x00, 0x00, 0x00,
        0x00, 0x00, 0x07, 0x00,
    };
    expect_bytes(packed, expected_pitch, VIOTIN_PITCH_BYTES, "A4 pitch vector");

    BlePitch round;
    expect(ble_unpack_pitch(packed, sizeof(packed), &round) == 1, "unpack pitch");
    expect(round.midi == 69 && round.cents == 0 && round.confidence == 90, "pitch fields");
    expect(round.frequency_hz == 440.0f, "pitch hz");
    expect(round.string_index == 2 && round.flags == 0x03 && round.sequence == 7, "pitch tail");
    expect(strcmp(round.note, "A4") == 0 && round.valid == 1, "pitch name");

    pitch.valid = 0;
    pitch.flags = 0x01;
    ble_pack_pitch(packed, &pitch);
    expect(packed[1] == 0 && packed[9] == 0 && packed[10] == 0, "invalid pitch clears the note");

    BleLedCommand led;
    memset(&led, 0, sizeof(led));
    led.mode = VIOTIN_MODE_LESSON;
    led.midi = 72;
    led.string_index = 2;
    led.semitone = 3;
    led.r = 0;
    led.g = 0;
    led.b = 0;
    led.flags = 0;
    memcpy(led.note, "C5", 3);
    uint8_t led_bytes[VIOTIN_LED_BYTES];
    ble_pack_led(led_bytes, &led);
    const uint8_t expected_led[VIOTIN_LED_BYTES] = {
        0x01, 0x02, 0x48, 0x02, 0x03, 0x00, 0x00, 0x00,
        0x00, 'C', '5', 0x00, 0x00, 0x00, 0x00, 0x00,
    };
    expect_bytes(led_bytes, expected_led, VIOTIN_LED_BYTES, "C5 lesson vector");

    BleLedCommand led_round;
    expect(ble_unpack_led(led_bytes, sizeof(led_bytes), &led_round) == 1, "unpack led");
    expect(led_round.mode == VIOTIN_MODE_LESSON && led_round.midi == 72, "led mode");
    expect(led_round.string_index == 2 && led_round.semitone == 3, "led position");
    expect(strcmp(led_round.note, "C5") == 0, "led name");

    led.mode = VIOTIN_MODE_TUNE;
    led.midi = 0;
    led.string_index = 255;
    led.semitone = 255;
    led.note[0] = '\0';
    ble_pack_led(led_bytes, &led);
    expect(led_bytes[1] == VIOTIN_MODE_TUNE && led_bytes[3] == 255 && led_bytes[4] == 255, "tune command");

    BleDeviceInfo info;
    memset(&info, 0, sizeof(info));
    info.battery_percent = 255;
    info.battery_mv = 0;
    memcpy(info.firmware, "0.1.0", 6);
    info.string_count = 4;
    info.semitones_per_string = 25;
    info.string_length_mm = 328;
    info.led_order = 0;
    info.led_count = 100;
    uint8_t info_bytes[VIOTIN_INFO_BYTES];
    ble_pack_info(info_bytes, &info);
    const uint8_t expected_info[VIOTIN_INFO_BYTES] = {
        0x01, 0xff, 0x00, 0x00, '0', '.', '1', '.', '0', 0x00, 0x00, 0x00, 0x00, 0x00,
        0x04, 0x19, 0x48, 0x01, 0x00, 0x64,
    };
    expect_bytes(info_bytes, expected_info, VIOTIN_INFO_BYTES, "device info vector");

    BleDeviceInfo info_round;
    expect(ble_unpack_info(info_bytes, sizeof(info_bytes), &info_round) == 1, "unpack info");
    expect(info_round.battery_percent == 255 && info_round.battery_mv == 0, "battery unknown");
    expect(strcmp(info_round.firmware, "0.1.0") == 0, "firmware string");
    expect(info_round.string_count == 4 && info_round.semitones_per_string == 25, "string geometry");
    expect(info_round.string_length_mm == 328 && info_round.led_count == 100, "length and count");

    uint8_t short_buf[4] = {1, 2, 3, 4};
    expect(ble_unpack_pitch(short_buf, sizeof(short_buf), &round) == 0, "short pitch rejected");
    expect(ble_unpack_led(short_buf, sizeof(short_buf), &led_round) == 0, "short led rejected");

    if (g_failed) {
        fprintf(stderr, "ble tests failed\n");
        return 1;
    }
    printf("ble tests passed\n");
    return 0;
}
