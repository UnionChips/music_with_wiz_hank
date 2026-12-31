/**
 * First-position Viotin fingering.
 *
 * Strings are numbered the way the catalog stores them: 0 E, 1 A, 2 D, 3 G.
 * A finger is the tape number in that position, not a fret. Half-steps that
 * sit between tapes use .5:
 *
 *   0 open, 0.5, 1, 2, 2.5, 3, 3.5, 4
 *
 * G, D, A, and E share one pattern. Semitones above the open string:
 *   0→0, 1→0.5, 2→1, 3→2, 4→2.5, 5→3, 6→3.5, 7→4.
 * So Bb3 on G is 2 (same tape as F4 on D, C5 on A, and G5 on E),
 * and B3 on G is 2.5 (same spot as F#4 on D, C#5 on A, and G#5 on E).
 * Nothing here changes which pitch was written.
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

// Semitone offset from the open string → finger. Same on G, D, A, and E.
const FINGER_AT = { 0: 0, 1: 0.5, 2: 1, 3: 2, 4: 2.5, 5: 3, 6: 3.5, 7: 4 };
const FINGER_LINE = { 8: 4.5, 9: 5, 10: 6, 11: 6.5, 12: 7, 13: 7.5, 14: 8 };
const EIGHTH_FINGER_SEMI = 14;

function fingerLineForSemi(semi) {
    return FINGER_LINE[semi] ?? null;
}

function positionForSemi(semi) {
    if (semi == null || semi < 0) return null;
    return semi <= 7 ? 1 : 2;
}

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
    const finger = FINGER_AT[semi];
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

/**
 * Position 2 uses finger lines 5–8. Prefer the highest string whose
 * semitone lands on those lines (8–14). Past the 8th line, stay on E.
 */
function fingeringInPositionTwo(pitch) {
    const midi = midiOf(pitch);
    if (midi == null) return null;
    for (const string of ['0', '1', '2', '3']) {
        const semi = midi - OPEN_MIDI[string];
        if (semi < 8 || semi > EIGHTH_FINGER_SEMI) continue;
        const finger = fingerLineForSemi(semi);
        if (finger == null) continue;
        return {
            string,
            finger,
            position: 2,
            positionMark: '2',
            semi,
            reach: semi,
            beyond: false,
        };
    }
    const semi = midi - OPEN_MIDI[0];
    if (semi > EIGHTH_FINGER_SEMI) {
        return {
            string: '0',
            finger: 1,
            position: 2,
            positionMark: '2',
            semi,
            reach: semi,
            beyond: true,
        };
    }
    return null;
}

module.exports = {
    midiOf,
    stringId,
    semitonesAboveOpen,
    fingerOnString,
    preferredFingering,
    fingerLineForSemi,
    positionForSemi,
    fingeringInPositionTwo,
    EIGHTH_FINGER_SEMI,
};
