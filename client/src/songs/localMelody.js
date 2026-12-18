import { PITCH_MAP } from './violinFingering.js';

// One beat on the lesson clock, before the tempo slider scales playback.
const BEAT_MS = 833;
const START_MS = 1200;

export { PITCH_MAP };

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
