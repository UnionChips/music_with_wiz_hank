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
// Finger lines below first position, named by the G-string note on that tape:
// 5th = E, 6th = F, 7th = G (octave), 8th = A. Semitones between tapes are .5.
const FINGER_LINE = { 8: 4.5, 9: 5, 10: 6, 11: 6.5, 12: 7, 13: 7.5, 14: 8 };
export const EIGHTH_FINGER_SEMI = 14;

export function fingerLineForSemi(semi) {
    return FINGER_LINE[semi] ?? null;
}

export function semiOfNote(note) {
    if (!note || note.pitch === 'rest' || note.role === 'rest') return null;
    const reached = Number(note.reach);
    if (Number.isFinite(reached) && reached > 0) return reached;
    return semitonesAboveOpen(note.string, note.pitch);
}

/** Position 1 is finger lines 1–4. Position 2 is finger lines 5–8, and past the 8th line. */
export function positionForSemi(semi) {
    if (semi == null || semi < 0) return null;
    return semi <= 7 ? 1 : 2;
}

export function positionLabelForSemi(semi) {
    const position = positionForSemi(semi);
    if (position == null) return '';
    if (semi > EIGHTH_FINGER_SEMI) return `Pos ${position} · beyond 8th line`;
    return `Pos ${position}`;
}

export function withFingerLine(note) {
    if (!note || note.pitch === 'rest' || note.role === 'rest') return note;
    const semi = semiOfNote(note);
    if (semi == null || semi < 0) return note;
    const position = positionForSemi(semi);
    const next = {
        ...note,
        position,
        positionMark: String(position),
        beyond: semi > EIGHTH_FINGER_SEMI,
    };
    const finger = fingerLineForSemi(semi);
    if (finger != null) next.finger = finger;
    if (semi > 7) next.reach = semi;
    else delete next.reach;
    return next;
}

/** Mark a shift when the hand moves between Position 1 and Position 2. */
export function withPositionShifts(notes) {
    let previous = null;
    return notes.map((note) => {
        if (!note || note.pitch === 'rest' || note.role === 'rest') return note;
        const position = note.position ?? positionForSemi(semiOfNote(note));
        const shift = previous != null && position != null && position !== previous;
        if (position != null) previous = position;
        return { ...note, shift };
    });
}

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

const MAX_ALTERNATE_SEMI = 21;

function fingerForSemi(semi) {
    if (semi <= 7) return FINGER_AT[semi] ?? null;
    return fingerLineForSemi(semi);
}

/**
 * Other places to play `note` on the lower strings.
 * Position 1 is lines 1–4. Position 2 is lines 5–8. Past the 8th line is marked.
 */
export function alternateStringSpots(note) {
    const chosen = stringId(note?.string);
    const midi = midiOf(note?.pitch);
    if (chosen == null || midi == null) return [];
    const spots = [];
    for (let string = chosen + 1; string <= 3; string += 1) {
        const semi = midi - OPEN_MIDI[string];
        if (semi < 0 || semi > MAX_ALTERNATE_SEMI) continue;
        const position = positionForSemi(semi);
        const beyond = semi > EIGHTH_FINGER_SEMI;
        spots.push({
            string,
            finger: beyond ? '' : fingerForSemi(semi),
            position,
            positionLabel: beyond
                ? `Pos ${position} · beyond 8th line`
                : `Pos ${position} · ${fingerForSemi(semi)}`,
            semi,
            beyond,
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
 * Lines 5–8 use fingers 4.5–8. Notes past the 8th line keep their reach.
 */
export function fingeringProblem(note) {
    if (!note || note.pitch === 'rest' || note.role === 'rest') return null;
    const semi = semiOfNote(note);
    if (semi == null || semi < 0) {
        return `${note.pitch} cannot be played on string ${note.string}`;
    }
    const reach = Number(note.reach);
    if (Number.isFinite(reach) && reach > 7 && reach !== semi) {
        return `${note.pitch} shift is not ${reach} semitones above that string`;
    }
    if (semi > 7) {
        const above = semitonesAboveOpen(note.string, note.pitch);
        if (above !== semi) {
            return `${note.pitch} is not ${semi} semitones above that string`;
        }
        if (semi <= EIGHTH_FINGER_SEMI) {
            const expected = fingerLineForSemi(semi);
            if (expected != null && note.finger !== expected) {
                return `${note.pitch} on string ${note.string} is finger ${note.finger}, expected ${expected}`;
            }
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
