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

export const POSITION_OFFSET = { 1: 0, 3: 3, 5: 5, 7: 10, 9: 14 };
export const POSITION_MARK = { 1: 'I', 3: 'III', 5: 'V', 7: 'VII', 9: 'IX' };

export function fingeringInPosition(string, pitch, position) {
    const offset = POSITION_OFFSET[position];
    if (offset == null) return null;
    const semi = semitonesAboveOpen(string, pitch);
    if (semi == null) return null;
    const local = semi - offset;
    if (local < 0 || local > 7) return null;
    const finger = FINGER_AT[local];
    if (finger == null) return null;
    const placed = { string: stringId(string), finger, position, semi };
    if (semi > 7) placed.reach = semi;
    return placed;
}

const POSITION_WORD = { 1: '1st pos', 3: '3rd pos', 5: '5th pos', 7: '7th pos', 9: '9th pos' };
const MAX_ALTERNATE_SEMI = POSITION_OFFSET[9] + 7;

/**
 * Other places to play `note` on the lower strings, up through 9th position.
 * Each pitch has one spot on a string; the finger and position are the lowest
 * standard position that reaches that spot.
 */
export function alternateStringSpots(note) {
    const chosen = stringId(note?.string);
    const midi = midiOf(note?.pitch);
    if (chosen == null || midi == null) return [];
    const spots = [];
    for (let string = chosen + 1; string <= 3; string += 1) {
        const semi = midi - OPEN_MIDI[string];
        if (semi < 0 || semi > MAX_ALTERNATE_SEMI) continue;
        let placed = null;
        for (const position of [1, 3, 5, 7, 9]) {
            placed = fingeringInPosition(string, note.pitch, position);
            if (placed) break;
        }
        if (!placed) continue;
        spots.push({
            string,
            finger: placed.finger,
            position: placed.position,
            positionLabel: POSITION_WORD[placed.position],
            semi,
            reach: semi > 7 ? semi : undefined,
        });
    }
    return spots;
}

export function applyPositionMode(note, mode) {
    if (!note || mode !== 'higher' || !note.higher) return note;
    const next = { ...note, ...note.higher };
    if (!note.higher.reach) delete next.reach;
    return next;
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
        const above = semitonesAboveOpen(note.string, note.pitch);
        if (above !== reach) {
            return `${note.pitch} shift is not ${reach} semitones above that string`;
        }
        if (note.position && note.position !== 1) {
            const placed = fingeringInPosition(note.string, note.pitch, note.position);
            if (!placed || placed.finger !== note.finger) {
                return `${note.pitch} is not finger ${note.finger} in position ${note.position}`;
            }
            return null;
        }
        if (stringId(note.string) !== 0) {
            return `${note.pitch} shift is not on the E string`;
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
