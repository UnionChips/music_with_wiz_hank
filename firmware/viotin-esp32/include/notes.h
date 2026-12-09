#pragma once

#ifdef __cplusplus
extern "C" {
#endif

typedef struct {
    int midi;
    int cents;
    char name[8];
} NoteName;

// Nearest equal-tempered note (A4 = 440 Hz), sharps only. `name` is empty
// and midi is 0 when `hz` is not usable.
void note_from_hz(float hz, NoteName *out);

#ifdef __cplusplus
}
#endif
