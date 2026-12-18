/**
 * First-position Viotin fingering.
 *
 * Strings are numbered the way the catalog stores them: 0 E, 1 A, 2 D, 3 G.
 * A finger is the tape number in that position, not a fret. Half-steps that
 * sit between tapes use .5:
 *
 *   0 open, 0.5, 1, 2, 2.5, 3, 3.5, 4
 *
 * D, A, and E share one pattern (minor 3rd is finger 2, major 3rd is 2.5),
 * so A-string A# is 0.5, A-string C# is 2.5, and D-string F# is 2.5.
 * F on E is 0.5 and F# on E is 1. G is the exception: Bb is 1.5 and B is 2,
 * because those are the low and natural second fingers on that string.
 * The same physical half-step is still 1.5 / 2.5 / 3.5 when it falls between
 * two whole-step tapes. Nothing here changes which pitch was written.
 */

const LETTER = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

const OPEN_MIDI = { 0: 76, 1: 69, 2: 62, 3: 55 };

const STRING_ID = {
    0: 0,
    1: 1,
    2: 2,
    3: 3,
    E: 0,
    A: 1,
    D: 2,
    G: 3,
    e: 0,
    a: 1,
    d: 2,
    g: 3,
};

// Semitone offset from the open string → finger. G differs at 3 and 4.
const FINGER_AT = {
    0: { 0: 0, 1: 0.5, 2: 1, 3: 2, 4: 2.5, 5: 3, 6: 3.5, 7: 4 },
    1: { 0: 0, 1: 0.5, 2: 1, 3: 2, 4: 2.5, 5: 3, 6: 3.5, 7: 4 },
    2: { 0: 0, 1: 0.5, 2: 1, 3: 2, 4: 2.5, 5: 3, 6: 3.5, 7: 4 },
    3: { 0: 0, 1: 0.5, 2: 1, 3: 1.5, 4: 2, 5: 3, 6: 3.5, 7: 4 },
};

function midiOf(pitch) {
    const match = String(pitch || '').match(/^([A-G])([#b])?(\d)$/);
    if (!match) return null;
    let pc = LETTER[match[1]];
    if (match[2] === '#') pc += 1;
    if (match[2] === 'b') pc -= 1;
    return (Number(match[3]) + 1) * 12 + pc;
}

function stringId(string) {
    if (string == null || string === '') return null;
    const id = STRING_ID[string];
    return id == null ? null : id;
}

function semitonesAboveOpen(string, pitch) {
    const id = stringId(string);
    const midi = midiOf(pitch);
    if (id == null || midi == null) return null;
    return midi - OPEN_MIDI[id];
}

function fingerOnString(string, pitch) {
    const id = stringId(string);
    const semi = semitonesAboveOpen(string, pitch);
    if (id == null || semi == null || semi < 0 || semi > 7) return null;
    const finger = FINGER_AT[id][semi];
    return finger == null ? null : finger;
}

/** Highest string that can play `pitch` in first position. */
function preferredFingering(pitch) {
    for (const string of ['0', '1', '2', '3']) {
        const finger = fingerOnString(string, pitch);
        if (finger != null) return { string, finger };
    }
    return null;
}

module.exports = {
    midiOf,
    stringId,
    semitonesAboveOpen,
    fingerOnString,
    preferredFingering,
};
