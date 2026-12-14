// Concert pitch in Hz. Accepts sharps (F#4) and flats (Gb4, Cb5).
const LETTER = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

export function noteToFreq(noteStr) {
    const match = String(noteStr || '').match(/^([A-G])([#b])?([0-8])$/);
    if (!match) return 440;

    const [, letter, accidental, octaveText] = match;
    let pitchClass = LETTER[letter];
    if (accidental === '#') pitchClass += 1;
    if (accidental === 'b') pitchClass -= 1;

    const midi = (parseInt(octaveText, 10) + 1) * 12 + pitchClass;
    const semitonesFromA4 = midi - 69;
    return 440 * 2 ** (semitonesFromA4 / 12);
}
