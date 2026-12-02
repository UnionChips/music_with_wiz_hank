// One beat on the lesson clock, before the tempo slider scales playback.
const BEAT_MS = 833;
const START_MS = 1200;

// Same first-position map the note runner uses. G3 is the lowest violin string.
const PITCH_MAP = {
    G3: { string: 3, finger: 0 },
    'G#3': { string: 3, finger: 0.5 },
    Ab3: { string: 3, finger: 0.5 },
    A3: { string: 3, finger: 1 },
    'A#3': { string: 3, finger: 1.5 },
    Bb3: { string: 3, finger: 1.5 },
    B3: { string: 3, finger: 2 },
    C4: { string: 3, finger: 3 },
    'C#4': { string: 3, finger: 3.5 },
    Db4: { string: 3, finger: 3.5 },
    D4: { string: 2, finger: 0 },
    'D#4': { string: 2, finger: 0.5 },
    Eb4: { string: 2, finger: 0.5 },
    E4: { string: 2, finger: 1 },
    F4: { string: 2, finger: 2 },
    'F#4': { string: 2, finger: 2.5 },
    Gb4: { string: 2, finger: 2.5 },
    G4: { string: 2, finger: 3 },
    'G#4': { string: 2, finger: 3.5 },
    Ab4: { string: 2, finger: 3.5 },
    A4: { string: 1, finger: 0 },
    'A#4': { string: 1, finger: 0.5 },
    Bb4: { string: 1, finger: 0.5 },
    B4: { string: 1, finger: 1 },
    C5: { string: 1, finger: 2 },
    'C#5': { string: 1, finger: 2.5 },
    Db5: { string: 1, finger: 2.5 },
    D5: { string: 1, finger: 3 },
    'D#5': { string: 1, finger: 3.5 },
    Eb5: { string: 1, finger: 3.5 },
    E5: { string: 0, finger: 0 },
    F5: { string: 0, finger: 0.5 },
    'F#5': { string: 0, finger: 1 },
    Gb5: { string: 0, finger: 1 },
    G5: { string: 0, finger: 2 },
    'G#5': { string: 0, finger: 2.5 },
    Ab5: { string: 0, finger: 2.5 },
    A5: { string: 0, finger: 3 },
};

export function normalizeMelodyNotes(notes) {
    let beat = 0;
    return (notes || []).map((note, index) => {
        const pitch = note.pitch;
        const mapped = PITCH_MAP[pitch] || {};
        const beats = note.beats ?? note.durationBeats;
        const atBeat = note.beat != null ? Number(note.beat) : beat;
        const startTime =
            note.startTime != null
                ? note.startTime
                : Math.round(START_MS + atBeat * BEAT_MS);
        const duration =
            note.duration != null
                ? note.duration
                : Math.round(Number(beats ?? 1) * BEAT_MS);
        if (note.beat == null) beat = atBeat + Number(beats ?? 1);
        else
            beat = Math.max(beat, atBeat + Number(beats ?? duration / BEAT_MS));
        const isRest = note.role === 'rest' || pitch === 'rest';
        return {
            ...note,
            id: note.id ?? index + 1,
            pitch,
            string: note.string ?? mapped.string,
            finger: note.finger ?? mapped.finger,
            startTime,
            duration,
            role: isRest ? 'rest' : note.role || 'melody',
        };
    });
}

export function applyLocalFourMelody(song, melody) {
    if (!song || song.id !== 'four') return song;
    const rawNotes = melody?.notes || melody?.default?.notes;
    if (!Array.isArray(rawNotes) || rawNotes.length === 0) return song;
    return {
        ...song,
        chartNotes: song.chartNotes || song.notes,
        notes: normalizeMelodyNotes(rawNotes),
        sections:
            Array.isArray(melody.sections) && melody.sections.length > 0
                ? melody.sections
                : song.sections,
        melodySource: 'local',
    };
}
