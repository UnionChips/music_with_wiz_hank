// One octave of a song's scale, inside the Viotin range G3–A5, then back down.

const SHARP_SPELLING = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const FLAT_SPELLING = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
const PITCH_CLASS = {
    C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5,
    'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11,
};
const FLAT_KEYS = new Set(['F', 'Bb', 'Eb', 'Ab', 'Db', 'Gb', 'Cb']);
const LOW_MIDI = 55; // G3
const HIGH_MIDI = 81; // A5
const BEAT_MS = 833;

const MAJOR = [0, 2, 4, 5, 7, 9, 11, 12];
const MINOR = [0, 2, 3, 5, 7, 8, 10, 12];
const MINOR_PENTATONIC = [0, 3, 5, 7, 10, 12];

function midiToName(midi, flats) {
    const pc = ((midi % 12) + 12) % 12;
    const octave = Math.floor(midi / 12) - 1;
    const name = (flats ? FLAT_SPELLING : SHARP_SPELLING)[pc];
    return `${name}${octave}`;
}

export function parseKey(key) {
    const text = String(key || '').trim();
    const signature = text.match(/^(\d+)\s+(sharp|flat)/i);
    if (signature) {
        const count = Number(signature[1]);
        const sharpOrder = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'C#'];
        const flatOrder = ['C', 'F', 'Bb', 'Eb', 'Ab', 'Db', 'Gb', 'Cb'];
        const tonic = (signature[2].toLowerCase().startsWith('s') ? sharpOrder : flatOrder)[count];
        if (!tonic) return null;
        return { tonic, minor: false, pentatonic: false };
    }
    const named = text.match(/^([A-G](?:#|b)?)\s+(major|minor)(\s+pentatonic)?/i);
    if (!named) return null;
    return {
        tonic: named[1][0].toUpperCase() + named[1].slice(1),
        minor: named[2].toLowerCase() === 'minor',
        pentatonic: Boolean(named[3]),
    };
}

function prefersFlats(parsed) {
    if (!parsed.minor) return FLAT_KEYS.has(parsed.tonic);
    const relative = (PITCH_CLASS[parsed.tonic] + 3) % 12;
    const relativeName = FLAT_SPELLING[relative];
    return FLAT_KEYS.has(relativeName) || ['Bb', 'Eb', 'Ab', 'Db', 'Gb'].includes(relativeName);
}

function octaveStart(pitchClass) {
    for (let midi = LOW_MIDI; midi <= HIGH_MIDI - 12; midi += 1) {
        if (midi % 12 === pitchClass) return midi;
    }
    return null;
}

export function buildScaleNotes(key, fingeringFor) {
    const parsed = parseKey(key);
    if (!parsed || PITCH_CLASS[parsed.tonic] == null) return [];
    const start = octaveStart(PITCH_CLASS[parsed.tonic]);
    if (start == null) return [];
    const flats = prefersFlats(parsed);
    const degrees = parsed.pentatonic ? MINOR_PENTATONIC : parsed.minor ? MINOR : MAJOR;
    const up = degrees.map((step) => start + step);
    const down = up.slice(1, -1).reverse();
    const midis = [...up, ...down];
    return midis.map((midi, index) => {
        const pitch = midiToName(midi, flats);
        const finger = fingeringFor ? fingeringFor(pitch) : null;
        return {
            id: `scale-${index}`,
            pitch,
            string: finger ? finger.string : 1,
            finger: finger ? finger.finger : 0,
            startTime: index * BEAT_MS,
            duration: BEAT_MS,
            lyric: pitch.replace(/\d/, ''),
            role: 'melody',
        };
    });
}
