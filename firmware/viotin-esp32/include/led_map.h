#pragma once

#ifdef __cplusplus
extern "C" {
#endif

typedef struct {
    int string_count;
    int semitones_per_string;
    float string_length_mm;
    int order; // 0 string-major, 1 fret-major
} ViotinMap;

typedef struct {
    int valid;
    int midi;
    int cents;
} PlayedPitch;

typedef struct {
    int mode;
    int midi;
    int string_index; // 0=G, 1=D, 2=A, 3=E, 255 = derive from midi
    int semitone;     // semitones from the nut, 255 = derive
    int r;
    int g;
    int b;
    int flags; // bit 1: use r,g,b as the lesson waiting color
} LedCommandIn;

typedef struct {
    int lit;
    int index;
    int string_index;
    int semitone;
    int r;
    int g;
    int b;
} LedLight;

ViotinMap viotin_default_map(void);

// d = L * (1 - 2^(-n/12)). Semitone 0 is the nut (0 mm).
float viotin_distance_mm(int semitone, float string_length_mm);

int viotin_led_count(const ViotinMap *map);

// -1 when the string or semitone is outside the map.
int viotin_led_index(const ViotinMap *map, int string_index, int semitone);

// Smallest non-negative semitone that can play `midi` (highest string that
// reaches it). Returns 0 and writes 255 when the note does not fit.
int viotin_place(int midi, int *string_index, int *semitone);

// Tuner and lesson color rules. One LED, or lit = 0.
void viotin_led_decision(
    const ViotinMap *map,
    const PlayedPitch *played,
    const LedCommandIn *cmd,
    LedLight *out);

#ifdef __cplusplus
}
#endif
