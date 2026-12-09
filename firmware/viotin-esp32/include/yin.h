#pragma once

#ifdef __cplusplus
extern "C" {
#endif

typedef struct {
    float frequency_hz;
    float confidence; // 0..1
    int valid;
} YinResult;

// Monophonic YIN pitch estimate. `samples` is a time-domain buffer at
// `sample_rate` Hz. Not reentrant: the difference-function buffers are
// static. Violin range defaults are G3..E7 (see viotin_config.h).
YinResult yin_detect(const float *samples, int length, float sample_rate);

#ifdef __cplusplus
}
#endif
