#include "led_map.h"

#include "viotin_config.h"

#include <math.h>

static const int OPEN_MIDI[4] = {
    VIOTIN_OPEN_MIDI_0,
    VIOTIN_OPEN_MIDI_1,
    VIOTIN_OPEN_MIDI_2,
    VIOTIN_OPEN_MIDI_3,
};

ViotinMap viotin_default_map(void) {
    ViotinMap map;
    map.string_count = VIOTIN_STRING_COUNT;
    map.semitones_per_string = VIOTIN_SEMITONES_PER_STRING;
    map.string_length_mm = VIOTIN_STRING_LENGTH_MM;
    map.order = VIOTIN_LED_ORDER;
    return map;
}

float viotin_distance_mm(int semitone, float string_length_mm) {
    if (semitone <= 0 || !(string_length_mm > 0.0f)) return 0.0f;
    return string_length_mm * (1.0f - powf(2.0f, -((float)semitone) / 12.0f));
}

int viotin_led_count(const ViotinMap *map) {
    if (!map || map->string_count < 1 || map->semitones_per_string < 1) return 0;
    return map->string_count * map->semitones_per_string;
}

int viotin_led_index(const ViotinMap *map, int string_index, int semitone) {
    if (!map) return -1;
    if (string_index < 0 || string_index >= map->string_count) return -1;
    if (semitone < 0 || semitone >= map->semitones_per_string) return -1;
    if (map->order == 1) return semitone * map->string_count + string_index;
    return string_index * map->semitones_per_string + semitone;
}

int viotin_place(int midi, int *string_index, int *semitone) {
    int limit = VIOTIN_STRING_COUNT;
    if (limit > 4) limit = 4;
    int best_s = -1;
    int best_n = 1000;
    for (int s = 0; s < limit; s++) {
        int n = midi - OPEN_MIDI[s];
        if (n >= 0 && n < VIOTIN_SEMITONES_PER_STRING && n < best_n) {
            best_n = n;
            best_s = s;
        }
    }
    if (best_s < 0) {
        if (string_index) *string_index = 255;
        if (semitone) *semitone = 255;
        return 0;
    }
    if (string_index) *string_index = best_s;
    if (semitone) *semitone = best_n;
    return 1;
}

static void paint(LedLight *out, int r, int g, int b) {
    out->r = r;
    out->g = g;
    out->b = b;
}

static void color_for_cents(LedLight *out, int cents) {
    if (cents <= VIOTIN_IN_TUNE_CENTS && cents >= -VIOTIN_IN_TUNE_CENTS) {
        paint(out, 0, VIOTIN_COLOR_GREEN_G, 0);
        return;
    }
    if (cents < 0) {
        paint(out, VIOTIN_COLOR_RED_R, 0, 0);
        return;
    }
    paint(out, 0, 0, VIOTIN_COLOR_BLUE_B);
}

void viotin_led_decision(
    const ViotinMap *map,
    const PlayedPitch *played,
    const LedCommandIn *cmd,
    LedLight *out) {
    if (!out) return;
    out->lit = 0;
    out->index = -1;
    out->string_index = 255;
    out->semitone = 255;
    out->r = 0;
    out->g = 0;
    out->b = 0;
    if (!map || !cmd || cmd->mode == VIOTIN_MODE_OFF) return;

    int string_index = 255;
    int semitone = 255;

    if (cmd->mode == VIOTIN_MODE_TUNE) {
        if (!played || !played->valid) return;
        if (!viotin_place(played->midi, &string_index, &semitone)) return;
        color_for_cents(out, played->cents);
    } else if (cmd->mode == VIOTIN_MODE_LESSON) {
        string_index = cmd->string_index;
        semitone = cmd->semitone;
        if (string_index < 0 || string_index >= map->string_count ||
            semitone < 0 || semitone >= map->semitones_per_string) {
            if (!viotin_place(cmd->midi, &string_index, &semitone)) return;
        }
        int hit = played && played->valid && played->midi == cmd->midi && cmd->midi > 0;
        if (hit) {
            color_for_cents(out, played->cents);
        } else if (cmd->flags & 0x02) {
            paint(out, cmd->r, cmd->g, cmd->b);
        } else {
            paint(out, VIOTIN_COLOR_AMBER_R, VIOTIN_COLOR_AMBER_G, VIOTIN_COLOR_AMBER_B);
        }
    } else {
        return;
    }

    int index = viotin_led_index(map, string_index, semitone);
    if (index < 0) return;
    out->lit = 1;
    out->index = index;
    out->string_index = string_index;
    out->semitone = semitone;
}
