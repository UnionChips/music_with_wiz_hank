#pragma once

// Shared Viotin constants. This header is included by the ESP32 firmware
// and by the native unit tests, so it stays free of ESP-IDF types.
//
// Board pins and the ADC channel live in main.cpp. The target is an
// ESP32-S3-DevKitC-1. See firmware/viotin-esp32/README.md.

#define VIOTIN_FIRMWARE_VERSION "0.1.0"
#define VIOTIN_DEVICE_NAME "Hank's Viotin"

// 48 kHz keeps several samples per cycle up at E7 (~2637 Hz, period
// ~18 samples). G3 (~196 Hz) still fits several periods in the window.
#define VIOTIN_SAMPLE_RATE_HZ 48000
#define VIOTIN_WINDOW_SAMPLES 4096
#define VIOTIN_HOP_SAMPLES 1024

// YIN absolute threshold from de Cheveigné & Kawahara. Lower is stricter.
#define VIOTIN_YIN_THRESHOLD 0.12f
#define VIOTIN_MIN_CONFIDENCE 0.80f
#define VIOTIN_MIN_FREQUENCY_HZ 175.0f
#define VIOTIN_MAX_FREQUENCY_HZ 2900.0f
// Centered ADC samples are about ±1.0 full scale. Raise this if bow noise
// lights a random LED in a quiet room.
#define VIOTIN_SILENCE_RMS 0.008f

// Multiply the detected frequency if a reference tuner shows a consistent
// scale error (ADC clock not exactly VIOTIN_SAMPLE_RATE_HZ). 1.0 leaves
// the estimate alone.
#define VIOTIN_FREQ_SCALE 1.0f

#define VIOTIN_IN_TUNE_CENTS 5

// Four strings, semitones 0..24 from the nut (open through two octaves).
// Semitone 24 on the E string is E7. LED order:
//   0 = string-major: all of G (nut → end), then D, A, E
//   1 = fret-major: all four strings at semitone 0, then semitone 1, ...
#define VIOTIN_STRING_COUNT 4
#define VIOTIN_SEMITONES_PER_STRING 25
#define VIOTIN_STRING_LENGTH_MM 328.0f
#define VIOTIN_LED_ORDER 0

// Open strings, low to high: G3, D4, A4, E5.
#define VIOTIN_OPEN_MIDI_0 55
#define VIOTIN_OPEN_MIDI_1 62
#define VIOTIN_OPEN_MIDI_2 69
#define VIOTIN_OPEN_MIDI_3 76

#define VIOTIN_BLE_NOTIFY_MS 50

// Waiting-for-the-note color in lesson mode (amber). In-tune / flat / sharp
// colors match the Studio preview: green, red, blue.
#define VIOTIN_COLOR_AMBER_R 255
#define VIOTIN_COLOR_AMBER_G 160
#define VIOTIN_COLOR_AMBER_B 0
#define VIOTIN_COLOR_GREEN_G 180
#define VIOTIN_COLOR_RED_R 180
#define VIOTIN_COLOR_BLUE_B 180

#define VIOTIN_MODE_OFF 0
#define VIOTIN_MODE_TUNE 1
#define VIOTIN_MODE_LESSON 2

#define VIOTIN_PITCH_BYTES 20
#define VIOTIN_LED_BYTES 16
#define VIOTIN_INFO_BYTES 20
