#include "ble_proto.h"

#include "viotin_config.h"

#include <string.h>

#if __BYTE_ORDER__ != __ORDER_LITTLE_ENDIAN__
#error "Viotin BLE floats are packed little-endian"
#endif

static void write_ascii(uint8_t *dest, size_t length, const char *text) {
    memset(dest, 0, length);
    if (!text) return;
    size_t n = strlen(text);
    if (n > length) n = length;
    // Keep a trailing NUL when the field is longer than the text.
    if (n == length) n -= 1;
    memcpy(dest, text, n);
}

static void read_ascii(char *dest, size_t dest_len, const uint8_t *src, size_t src_len) {
    size_t n = src_len;
    if (n >= dest_len) n = dest_len - 1;
    memcpy(dest, src, n);
    dest[n] = '\0';
    // Stop at the first NUL already copied; strlen callers see a C string.
    for (size_t i = 0; i < n; i++) {
        if (dest[i] == '\0') {
            dest[i + 1 < dest_len ? i : dest_len - 1] = '\0';
            break;
        }
    }
}

static int clamp_u8(int value) {
    if (value < 0) return 0;
    if (value > 255) return 255;
    return value;
}

static int clamp_cents(int value) {
    if (value < -128) return -128;
    if (value > 127) return 127;
    return value;
}

void ble_pack_pitch(uint8_t *out, const BlePitch *pitch) {
    memset(out, 0, VIOTIN_PITCH_BYTES);
    if (!pitch) return;
    out[0] = 1;
    out[1] = (uint8_t)(pitch->valid ? clamp_u8(pitch->midi) : 0);
    out[2] = (uint8_t)(int8_t)(pitch->valid ? clamp_cents(pitch->cents) : 0);
    int confidence = pitch->confidence;
    if (confidence < 0) confidence = 0;
    if (confidence > 100) confidence = 100;
    out[3] = (uint8_t)confidence;
    float hz = pitch->valid ? pitch->frequency_hz : 0.0f;
    memcpy(out + 4, &hz, sizeof(hz));
    out[8] = (uint8_t)(pitch->valid ? clamp_u8(pitch->string_index) : 255);
    out[9] = (uint8_t)(pitch->valid ? (pitch->flags & 0xff) : 0);
    write_ascii(out + 10, 8, pitch->valid ? pitch->note : "");
    uint16_t sequence = (uint16_t)(pitch->sequence & 0xffff);
    memcpy(out + 18, &sequence, sizeof(sequence));
}

int ble_unpack_pitch(const uint8_t *data, size_t length, BlePitch *out) {
    if (!data || !out || length < VIOTIN_PITCH_BYTES) return 0;
    memset(out, 0, sizeof(*out));
    if (data[0] != 1) return 0;
    out->midi = data[1];
    out->cents = (int8_t)data[2];
    out->confidence = data[3];
    memcpy(&out->frequency_hz, data + 4, sizeof(out->frequency_hz));
    out->string_index = data[8];
    out->flags = data[9];
    read_ascii(out->note, sizeof(out->note), data + 10, 8);
    uint16_t sequence = 0;
    memcpy(&sequence, data + 18, sizeof(sequence));
    out->sequence = sequence;
    out->valid = (out->flags & 0x01) ? 1 : 0;
    return 1;
}

void ble_pack_led(uint8_t *out, const BleLedCommand *cmd) {
    memset(out, 0, VIOTIN_LED_BYTES);
    if (!cmd) return;
    out[0] = 1;
    out[1] = (uint8_t)clamp_u8(cmd->mode);
    out[2] = (uint8_t)clamp_u8(cmd->midi);
    out[3] = (uint8_t)clamp_u8(cmd->string_index);
    out[4] = (uint8_t)clamp_u8(cmd->semitone);
    out[5] = (uint8_t)clamp_u8(cmd->r);
    out[6] = (uint8_t)clamp_u8(cmd->g);
    out[7] = (uint8_t)clamp_u8(cmd->b);
    out[8] = (uint8_t)(cmd->flags & 0xff);
    write_ascii(out + 9, 6, cmd->note);
}

int ble_unpack_led(const uint8_t *data, size_t length, BleLedCommand *out) {
    if (!data || !out || length < VIOTIN_LED_BYTES) return 0;
    memset(out, 0, sizeof(*out));
    if (data[0] != 1) return 0;
    out->mode = data[1];
    out->midi = data[2];
    out->string_index = data[3];
    out->semitone = data[4];
    out->r = data[5];
    out->g = data[6];
    out->b = data[7];
    out->flags = data[8];
    read_ascii(out->note, sizeof(out->note), data + 9, 6);
    return 1;
}

void ble_pack_info(uint8_t *out, const BleDeviceInfo *info) {
    memset(out, 0, VIOTIN_INFO_BYTES);
    if (!info) return;
    out[0] = 1;
    out[1] = (uint8_t)clamp_u8(info->battery_percent);
    uint16_t mv = (uint16_t)(info->battery_mv < 0 ? 0 : info->battery_mv > 65535 ? 65535 : info->battery_mv);
    memcpy(out + 2, &mv, sizeof(mv));
    write_ascii(out + 4, 10, info->firmware);
    out[14] = (uint8_t)clamp_u8(info->string_count);
    out[15] = (uint8_t)clamp_u8(info->semitones_per_string);
    uint16_t length_mm = (uint16_t)(info->string_length_mm < 0 ? 0 : info->string_length_mm);
    memcpy(out + 16, &length_mm, sizeof(length_mm));
    out[18] = (uint8_t)clamp_u8(info->led_order);
    out[19] = (uint8_t)clamp_u8(info->led_count);
}

int ble_unpack_info(const uint8_t *data, size_t length, BleDeviceInfo *out) {
    if (!data || !out || length < VIOTIN_INFO_BYTES) return 0;
    memset(out, 0, sizeof(*out));
    if (data[0] != 1) return 0;
    out->battery_percent = data[1];
    uint16_t mv = 0;
    memcpy(&mv, data + 2, sizeof(mv));
    out->battery_mv = mv;
    read_ascii(out->firmware, sizeof(out->firmware), data + 4, 10);
    out->string_count = data[14];
    out->semitones_per_string = data[15];
    uint16_t length_mm = 0;
    memcpy(&length_mm, data + 16, sizeof(length_mm));
    out->string_length_mm = length_mm;
    out->led_order = data[18];
    out->led_count = data[19];
    return 1;
}
