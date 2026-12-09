#pragma once

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

// Byte layouts are specified in docs/BLE_PROTOCOL.md. All multi-byte
// numbers are little-endian. Floats are IEEE-754 binary32.

#define VIOTIN_SERVICE_UUID "56494f54-0001-4000-8000-48414e4b0001"
#define VIOTIN_PITCH_UUID "56494f54-0002-4000-8000-48414e4b0002"
#define VIOTIN_LED_UUID "56494f54-0003-4000-8000-48414e4b0003"
#define VIOTIN_INFO_UUID "56494f54-0004-4000-8000-48414e4b0004"

typedef struct {
    int midi;
    int cents;
    int confidence; // 0..100
    float frequency_hz;
    int string_index;
    int flags;
    char note[8];
    unsigned sequence;
    int valid;
} BlePitch;

typedef struct {
    int mode;
    int midi;
    int string_index;
    int semitone;
    int r;
    int g;
    int b;
    int flags;
    char note[8];
} BleLedCommand;

typedef struct {
    int battery_percent; // 255 = unknown
    int battery_mv;      // 0 = unknown
    char firmware[12];
    int string_count;
    int semitones_per_string;
    int string_length_mm;
    int led_order;
    int led_count;
} BleDeviceInfo;

void ble_pack_pitch(uint8_t *out, const BlePitch *pitch);
int ble_unpack_pitch(const uint8_t *data, size_t length, BlePitch *out);

void ble_pack_led(uint8_t *out, const BleLedCommand *cmd);
int ble_unpack_led(const uint8_t *data, size_t length, BleLedCommand *out);

void ble_pack_info(uint8_t *out, const BleDeviceInfo *info);
int ble_unpack_info(const uint8_t *data, size_t length, BleDeviceInfo *out);

#ifdef __cplusplus
}
#endif
