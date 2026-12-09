import { noteToFreq } from '../audio/noteToFreq.js';

const NOTE_NAMES = [
    'C',
    'C#',
    'D',
    'D#',
    'E',
    'F',
    'F#',
    'G',
    'G#',
    'A',
    'A#',
    'B',
];
const NOTE_RE = /^([A-G])([#b])?([0-8])$/;

export function midiToHz(midi) {
    return 440 * 2 ** ((midi - 69) / 12);
}

export function midiToNote(midi) {
    const pc = ((midi % 12) + 12) % 12;
    const octave = Math.floor(midi / 12) - 1;
    return `${NOTE_NAMES[pc]}${octave}`;
}

export function noteToMidi(note) {
    if (!NOTE_RE.test(String(note || ''))) return null;
    const freq = noteToFreq(note);
    return Math.round(69 + 12 * Math.log2(freq / 440));
}

// Nearest equal-tempered note. Sharps only, matching the firmware.
export function describeFrequency(frequencyHz) {
    if (!Number.isFinite(frequencyHz) || frequencyHz <= 0) {
        return { frequencyHz: 0, midi: 0, cents: 0, note: '' };
    }
    const midiFloat = 69 + 12 * Math.log2(frequencyHz / 440);
    let midi = Math.round(midiFloat);
    let cents = Math.round((midiFloat - midi) * 100);
    if (cents > 50) {
        midi += 1;
        cents -= 100;
    } else if (cents < -50) {
        midi -= 1;
        cents += 100;
    }
    if (midi < 0) midi = 0;
    if (midi > 127) midi = 127;
    return { frequencyHz, midi, cents, note: midiToNote(midi) };
}
