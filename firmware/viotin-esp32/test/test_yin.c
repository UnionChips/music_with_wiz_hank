#include "notes.h"
#include "viotin_config.h"
#include "yin.h"

#define _USE_MATH_DEFINES
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#ifndef M_PI
#define M_PI 3.14159265358979323846
#endif

static int g_failed = 0;

static void expect(int cond, const char *message) {
    if (cond) return;
    fprintf(stderr, "FAIL %s\n", message);
    g_failed = 1;
}

static float midi_hz(int midi) {
    return 440.0f * powf(2.0f, ((float)midi - 69.0f) / 12.0f);
}

static void fill_sine(float *dst, int n, float freq) {
    for (int i = 0; i < n; i++) {
        dst[i] = 0.6f * sinf(2.0f * (float)M_PI * freq * (float)i / (float)VIOTIN_SAMPLE_RATE_HZ);
    }
}

static void fill_saw(float *dst, int n, float freq) {
    for (int i = 0; i < n; i++) {
        float phase = fmodf(freq * (float)i / (float)VIOTIN_SAMPLE_RATE_HZ, 1.0f);
        dst[i] = 0.6f * (2.0f * phase - 1.0f);
    }
}

static int cents_between(float hz, float target) {
    return (int)lround(1200.0 * log2((double)hz / (double)target));
}

static void expect_hz(const char *label, float actual, float target, int limit) {
    int cents = cents_between(actual, target);
    if (cents < 0) cents = -cents;
    if (cents > limit) {
        fprintf(stderr, "FAIL %s got %.2f Hz, target %.2f Hz (%d cents)\n", label, actual, target, cents);
        g_failed = 1;
    }
}

static void check_tone(const char *label, int midi, int saw, int limit) {
    enum { N = VIOTIN_WINDOW_SAMPLES };
    float *samples = (float *)malloc(sizeof(float) * N);
    float target = midi_hz(midi);
    if (saw) fill_saw(samples, N, target);
    else fill_sine(samples, N, target);
    YinResult result = yin_detect(samples, N, (float)VIOTIN_SAMPLE_RATE_HZ);
    char message[128];
    snprintf(message, sizeof(message), "%s valid", label);
    expect(result.valid, message);
    if (result.valid) expect_hz(label, result.frequency_hz, target, limit);
    NoteName note;
    note_from_hz(result.frequency_hz, &note);
    if (result.valid && note.midi != midi) {
        fprintf(stderr, "FAIL %s note %s midi %d, expected midi %d\n", label, note.name, note.midi, midi);
        g_failed = 1;
    }
    free(samples);
}

int main(void) {
    check_tone("sine G3", 55, 0, 5);
    check_tone("sine D4", 62, 0, 5);
    check_tone("sine A4", 69, 0, 5);
    check_tone("sine E5", 76, 0, 5);
    check_tone("sine A5", 81, 0, 5);
    check_tone("sine E6", 88, 0, 5);
    check_tone("sine B6", 95, 0, 8);
    check_tone("sine E7", 100, 0, 10);
    check_tone("saw D4", 62, 1, 8);
    check_tone("saw A4", 69, 1, 8);
    check_tone("saw E5", 76, 1, 8);
    check_tone("saw A5", 81, 1, 8);

    enum { N = VIOTIN_WINDOW_SAMPLES };
    float *samples = (float *)malloc(sizeof(float) * N);
    float sharp = midi_hz(69) * powf(2.0f, 15.0f / 1200.0f);
    fill_sine(samples, N, sharp);
    YinResult sharp_result = yin_detect(samples, N, (float)VIOTIN_SAMPLE_RATE_HZ);
    expect(sharp_result.valid, "sharp A4 valid");
    NoteName sharp_note;
    note_from_hz(sharp_result.frequency_hz, &sharp_note);
    expect(sharp_note.midi == 69, "sharp A4 stays A4");
    int delta = sharp_note.cents - 15;
    if (delta < 0) delta = -delta;
    if (!sharp_result.valid || delta > 4) {
        fprintf(stderr, "FAIL +15 cents came back as %s %+d cents (%.2f Hz)\n",
            sharp_note.name, sharp_note.cents, sharp_result.frequency_hz);
        g_failed = 1;
    }

    memset(samples, 0, sizeof(float) * N);
    YinResult quiet = yin_detect(samples, N, (float)VIOTIN_SAMPLE_RATE_HZ);
    expect(!quiet.valid, "silence is not a note");

    NoteName a4;
    note_from_hz(440.0f, &a4);
    expect(a4.midi == 69 && a4.cents == 0 && strcmp(a4.name, "A4") == 0, "A440 is A4");
    NoteName g3;
    note_from_hz(midi_hz(55), &g3);
    expect(g3.midi == 55 && strcmp(g3.name, "G3") == 0, "G3 name");
    NoteName e7;
    note_from_hz(midi_hz(100), &e7);
    expect(e7.midi == 100 && strcmp(e7.name, "E7") == 0, "E7 name");
    NoteName fs;
    note_from_hz(midi_hz(78), &fs);
    expect(strcmp(fs.name, "F#5") == 0, "F#5 name");

    free(samples);
    if (g_failed) {
        fprintf(stderr, "pitch tests failed\n");
        return 1;
    }
    printf("pitch tests passed\n");
    return 0;
}
