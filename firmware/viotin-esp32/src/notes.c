#include "notes.h"

#include <math.h>
#include <stdio.h>
#include <string.h>

static const char *NOTE_NAMES[12] = {
    "C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B",
};

void note_from_hz(float hz, NoteName *out) {
    if (!out) return;
    memset(out, 0, sizeof(*out));
    if (!(hz > 0.0f)) return;

    double midi_f = 69.0 + 12.0 * log2((double)hz / 440.0);
    int midi = (int)lround(midi_f);
    int cents = (int)lround((midi_f - (double)midi) * 100.0);
    if (cents > 50) {
        midi += 1;
        cents -= 100;
    } else if (cents < -50) {
        midi -= 1;
        cents += 100;
    }
    if (midi < 0) midi = 0;
    if (midi > 127) midi = 127;

    int pc = midi % 12;
    if (pc < 0) pc += 12;
    int octave = midi / 12 - 1;
    out->midi = midi;
    out->cents = cents;
    snprintf(out->name, sizeof(out->name), "%s%d", NOTE_NAMES[pc], octave);
}
