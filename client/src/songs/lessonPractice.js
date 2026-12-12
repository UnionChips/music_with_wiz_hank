// Practice-step window on the lesson clock (milliseconds, before the tempo slider).

export function rangeForStep(notes, step) {
    if (!step || !Array.isArray(notes) || notes.length === 0) return null;
    const start = notes.find((note) => note.id === step.startNote);
    const endId = step.endNote ?? notes[notes.length - 1].id;
    const end = notes.find((note) => note.id === endId);
    if (!start || !end) return null;
    const startTime = Number(start.startTime) || 0;
    const endTime = (Number(end.startTime) || 0) + (Number(end.duration) || 0);
    if (!(endTime > startTime)) return null;
    return {
        startTime,
        endTime,
        tempo: step.tempo ?? null,
    };
}
