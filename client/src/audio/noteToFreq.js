// Concert pitch in Hz. Accepts sharps (F#4) and flats (Gb4).
const SHARPS = {
    C: 0,
    'C#': 1,
    D: 2,
    'D#': 3,
    E: 4,
    F: 5,
    'F#': 6,
    G: 7,
    'G#': 8,
    A: 9,
    'A#': 10,
    B: 11,
};

const FLATS = {
    Cb: 11,
    Db: 1,
    Eb: 3,
    Fb: 4,
    Gb: 6,
    Ab: 8,
    Bb: 10,
};

export function noteToFreq(noteStr) {
    const match = String(noteStr || '').match(/^([A-G])([#b])?([0-8])$/);
    if (!match) return 440;

    const [, letter, accidental, octave] = match;
    const spelled = accidental ? `${letter}${accidental}` : letter;
    const pitchClass = accidental === 'b' ? FLATS[spelled] : SHARPS[spelled];
    if (pitchClass == null) return 440;

    const semitonesFromA4 = pitchClass + (parseInt(octave, 10) - 4) * 12 - 9;
    return 440 * 2 ** (semitonesFromA4 / 12);
}
