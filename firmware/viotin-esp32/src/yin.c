#include "yin.h"

#include "viotin_config.h"

#include <math.h>

// Cap the lag search. At 48 kHz this still reaches below G3
// (48000/511 ≈ 94 Hz) without putting a large buffer on the stack.
#define YIN_MAX_TAU 511

// Float keeps the inner loop on the ESP32-S3 hardware FPU. The sums are
// a couple of thousand terms, which fits in binary32.
static float s_diff[YIN_MAX_TAU + 1];
static float s_cmnd[YIN_MAX_TAU + 1];

static float parabolic(const float *diff, int tau) {
    float s0 = diff[tau - 1];
    float s1 = diff[tau];
    float s2 = diff[tau + 1];
    float denom = s0 - 2.0f * s1 + s2;
    if (denom == 0.0f) return (float)tau;
    return (float)tau + (s0 - s2) / (2.0f * denom);
}

YinResult yin_detect(const float *samples, int length, float sample_rate) {
    YinResult result;
    result.frequency_hz = 0.0f;
    result.confidence = 0.0f;
    result.valid = 0;

    if (!samples || length < 32 || !(sample_rate > 0.0f)) return result;

    int half = length / 2;
    float mean = 0.0f;
    for (int i = 0; i < length; i++) mean += samples[i];
    mean /= (float)length;

    float energy = 0.0f;
    for (int i = 0; i < length; i++) {
        float centered = samples[i] - mean;
        energy += centered * centered;
    }
    float rms = sqrtf(energy / (float)length);
    if (rms < VIOTIN_SILENCE_RMS) return result;

    int tau_min = (int)floorf(sample_rate / VIOTIN_MAX_FREQUENCY_HZ);
    if (tau_min < 2) tau_min = 2;
    int tau_max = (int)ceilf(sample_rate / VIOTIN_MIN_FREQUENCY_HZ);
    if (tau_max > half - 2) tau_max = half - 2;
    if (tau_max > YIN_MAX_TAU) tau_max = YIN_MAX_TAU;
    if (tau_max <= tau_min + 1) return result;

    for (int tau = 1; tau <= tau_max; tau++) {
        float sum = 0.0f;
        for (int i = 0; i < half; i++) {
            float delta = samples[i] - samples[i + tau];
            sum += delta * delta;
        }
        s_diff[tau] = sum;
    }

    s_cmnd[0] = 1.0f;
    float running = 0.0f;
    for (int tau = 1; tau <= tau_max; tau++) {
        running += s_diff[tau];
        s_cmnd[tau] = running == 0.0f ? 1.0f : (s_diff[tau] * (float)tau) / running;
    }

    int tau = -1;
    for (int t = tau_min; t < tau_max; t++) {
        if (s_cmnd[t] < VIOTIN_YIN_THRESHOLD && s_cmnd[t] <= s_cmnd[t + 1]) {
            tau = t;
            while (tau + 1 < tau_max && s_cmnd[tau + 1] < s_cmnd[tau]) tau++;
            break;
        }
    }

    if (tau < 0) {
        int best = tau_min;
        for (int t = tau_min + 1; t < tau_max; t++) {
            if (s_cmnd[t] < s_cmnd[best]) best = t;
        }
        if (s_cmnd[best] < 0.5) tau = best;
    }

    if (tau < 2) return result;

    float refined = parabolic(s_diff, tau);
    if (!(refined > 0.0f)) refined = (float)tau;
    float frequency = (sample_rate / refined) * VIOTIN_FREQ_SCALE;
    float confidence = 1.0f - s_cmnd[tau];
    if (confidence < 0.0f) confidence = 0.0f;
    if (confidence > 1.0f) confidence = 1.0f;

    result.frequency_hz = frequency;
    result.confidence = confidence;
    result.valid = confidence >= VIOTIN_MIN_CONFIDENCE &&
        frequency >= VIOTIN_MIN_FREQUENCY_HZ &&
        frequency <= VIOTIN_MAX_FREQUENCY_HZ;
    return result;
}
