/**
 * First-position Viotin fingering used when a chart omits string and finger.
 *
 * String numbers match the note runner: 0 E, 1 A, 2 D, 3 G.
 * G, D, A, and E share one map across semitones 0–7:
 *   0→0, 1→0.5, 2→1, 3→2, 4→2.5, 5→3, 6→3.5, 7→4.
 * Bb3 on G is 2. B3 on G is 2.5, the same tape as F#4 on D and C#5 on A.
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

const FINGER_AT = { 0: 0, 1: 0.5, 2: 1, 3: 2, 4: 2.5, 5: 3, 6: 3.5, 7: 4 };

const SPELLINGS = [
    'G3',
    'G#3',
    'Ab3',
    'A3',
    'A#3',
    'Bb3',
    'B3',
    'C4',
    'C#4',
    'Db4',
    'D4',
    'D#4',
    'Eb4',
    'E4',
    'F4',
    'F#4',
    'Gb4',
    'G4',
    'G#4',
    'Ab4',
    'A4',
    'A#4',
    'Bb4',
    'B4',
    'C5',
    'C#5',
    'Db5',
    'D5',
    'D#5',
    'Eb5',
    'E5',
    'F5',
    'F#5',
    'Gb5',
    'G5',
    'G#5',
    'Ab5',
    'A5',
    'A#5',
    'Bb5',
    'B5',
];

export function midiOf(pitch) {
    const match = String(pitch || '').match(/^([A-G])([#b])?(\d)$/);
    if (!match) return null;
    let pc = LETTER[match[1]];
    if (match[2] === '#') pc += 1;
    if (match[2] === 'b') pc -= 1;
    return (Number(match[3]) + 1) * 12 + pc;
}

export function stringId(string) {
    if (string == null || string === '') return null;
    const id = STRING_ID[string];
    return id == null ? null : id;
}

export function semitonesAboveOpen(string, pitch) {
    const id = stringId(string);
    const midi = midiOf(pitch);
    if (id == null || midi == null) return null;
    return midi - OPEN_MIDI[id];
}

export function fingerOnString(string, pitch) {
    const id = stringId(string);
    const semi = semitonesAboveOpen(string, pitch);
    if (id == null || semi == null || semi < 0 || semi > 7) return null;
    const finger = FINGER_AT[semi];
    return finger == null ? null : finger;
}

/** Highest string that can play `pitch` in first position. */
export function preferredFingering(pitch) {
    for (const string of [0, 1, 2, 3]) {
        const finger = fingerOnString(string, pitch);
        if (finger != null) return { string, finger };
    }
    return null;
}

export const PITCH_MAP = Object.fromEntries(
    SPELLINGS.map((pitch) => {
        const placed = preferredFingering(pitch);
        if (!placed) throw new Error(`No first-position fingering for ${pitch}`);
        return [pitch, placed];
    }),
);

/**
 * @returns {string|null} a problem description, or null when the note checks out.
 * Shifted notes (reach > 7 on the E string) keep their shift finger.
 */
export function fingeringProblem(note) {
    if (!note || note.pitch === 'rest' || note.role === 'rest') return null;
    const reach = Number(note.reach);
    if (Number.isFinite(reach) && reach > 7) {
        const aboveE = semitonesAboveOpen(0, note.pitch);
        if (stringId(note.string) !== 0 || reach !== aboveE) {
            return `${note.pitch} shift is not ${reach} semitones above open E`;
        }
        return null;
    }
    const finger = fingerOnString(note.string, note.pitch);
    if (finger == null) {
        return `${note.pitch} cannot be played on string ${note.string} in first position`;
    }
    if (note.finger !== finger) {
        return `${note.pitch} on string ${note.string} is finger ${note.finger}, expected ${finger}`;
    }
    return null;
}
