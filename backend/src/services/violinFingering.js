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

// Semitones to add to the first-position map. Position III puts the
// 1st finger where the 3rd finger sits in first position.
const POSITION_OFFSET = { 1: 0, 3: 3, 5: 5, 7: 10, 9: 14 };

function fingeringInPosition(string, pitch, position) {
    const offset = POSITION_OFFSET[position];
    if (offset == null) return null;
    const semi = semitonesAboveOpen(string, pitch);
    if (semi == null) return null;
    const local = semi - offset;
    if (local < 0 || local > 7) return null;
    const finger = FINGER_AT[local];
    if (finger == null) return null;
    const placed = { string: String(string), finger, position, semi };
    if (semi > 7) placed.reach = semi;
    return placed;
}

module.exports = {
    midiOf,
    stringId,
    semitonesAboveOpen,
    fingerOnString,
    preferredFingering,
    fingeringInPosition,
    POSITION_OFFSET,
};
