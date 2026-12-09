import { IN_TUNE_CENTS } from './protocol.js';

export const STRING_LENGTH_MM = 328;
export const STRING_COUNT = 4;
export const SEMITONES_PER_STRING = 25;
// Device order, low to high: G3, D4, A4, E5.
export const OPEN_MIDI = [55, 62, 69, 76];
export const DEVICE_STRING_NAMES = ['G', 'D', 'A', 'E'];

// Studio lessons number strings the other way: 0=E, 1=A, 2=D, 3=G.
export function studioStringToDevice(studioString) {
    const n = Number(studioString);
    if (!Number.isInteger(n) || n < 0 || n > 3) return 255;
    return 3 - n;
}

export function deviceStringToStudio(deviceString) {
    if (!Number.isInteger(deviceString) || deviceString < 0 || deviceString > 3)
        return null;
    return 3 - deviceString;
}

export function distanceFromNutMm(semitone, lengthMm = STRING_LENGTH_MM) {
    if (semitone <= 0 || !(lengthMm > 0)) return 0;
    return lengthMm * (1 - 2 ** (-semitone / 12));
}

export function ledCount(options = {}) {
    const strings = options.stringCount ?? STRING_COUNT;
    const semis = options.semitonesPerString ?? SEMITONES_PER_STRING;
    if (strings < 1 || semis < 1) return 0;
    return strings * semis;
}

export function ledIndex(stringIndex, semitone, options = {}) {
    const strings = options.stringCount ?? STRING_COUNT;
    const semis = options.semitonesPerString ?? SEMITONES_PER_STRING;
    const order = options.order ?? 'string-major';
    if (stringIndex < 0 || stringIndex >= strings) return -1;
    if (semitone < 0 || semitone >= semis) return -1;
    if (order === 'fret-major') return semitone * strings + stringIndex;
    return stringIndex * semis + semitone;
}

// Prefer an explicit studio fingering when the pitch fits on that string.
// Otherwise pick the smallest reachable semitone (the highest string).
export function placementForMidi(midi, options = {}) {
    const semis = options.semitonesPerString ?? SEMITONES_PER_STRING;
    if (
        options.studioString !== undefined &&
        options.studioString !== null &&
        options.studioString !== ''
    ) {
        const deviceString = studioStringToDevice(options.studioString);
        if (deviceString >= 0 && deviceString < OPEN_MIDI.length) {
            const n = midi - OPEN_MIDI[deviceString];
            if (n >= 0 && n < semis)
                return { stringIndex: deviceString, semitone: n };
        }
    }
    let best = null;
    const limit = Math.min(STRING_COUNT, OPEN_MIDI.length);
    for (let s = 0; s < limit; s += 1) {
        const n = midi - OPEN_MIDI[s];
        if (n >= 0 && n < semis && (!best || n < best.semitone)) {
            best = { stringIndex: s, semitone: n };
        }
    }
    return best;
}

export function tunerColor(cents) {
    if (Math.abs(cents) <= IN_TUNE_CENTS)
        return { r: 0, g: 180, b: 0, name: 'green' };
    if (cents < 0) return { r: 180, g: 0, b: 0, name: 'red' };
    return { r: 0, g: 0, b: 180, name: 'blue' };
}

const AMBER = { r: 255, g: 160, b: 0, name: 'amber' };

export function previewLed(mode, played, target) {
    const numeric =
        mode === 'tune'
            ? 1
            : mode === 'lesson'
              ? 2
              : mode === 'off'
                ? 0
                : Number(mode);
    if (!numeric) return null;
    if (numeric === 1) {
        if (!played?.valid) return null;
        const place = placementForMidi(played.midi);
        if (!place) return null;
        return {
            ...place,
            ...tunerColor(played.cents),
            note: played.note,
            index: ledIndex(place.stringIndex, place.semitone),
        };
    }
    if (numeric !== 2 || !target) return null;
    let place = null;
    if (
        target.stringIndex >= 0 &&
        target.stringIndex < STRING_COUNT &&
        target.semitone >= 0 &&
        target.semitone < SEMITONES_PER_STRING
    ) {
        place = { stringIndex: target.stringIndex, semitone: target.semitone };
    } else if (target.midi) {
        place = placementForMidi(target.midi);
    }
    if (!place) return null;
    const hit = Boolean(
        played?.valid && target.midi && played.midi === target.midi,
    );
    const color = hit ? tunerColor(played.cents) : AMBER;
    return {
        ...place,
        ...color,
        note: target.note || target.pitch || '',
        index: ledIndex(place.stringIndex, place.semitone),
    };
}
