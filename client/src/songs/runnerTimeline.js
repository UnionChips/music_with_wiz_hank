// The note runner plays sounding notes back to back. Written rests stay on
// the complete sheet; they are not drawn and they do not hold the timeline.

export function isRestNote(note) {
    if (!note) return false;
    return note.pitch === 'rest' || note.role === 'rest';
}

function byTime(left, right) {
    const delta =
        (Number(left.startTime) || 0) - (Number(right.startTime) || 0);
    if (delta) return delta;
    return (Number(left.id) || 0) - (Number(right.id) || 0);
}

/**
 * Drop rest entries and close the gap they occupied, so the next sounding
 * note begins when the previous one ends. Sounding notes, including grace
 * notes that have their own attack, keep their duration and order.
 * The input notes are not mutated.
 */
export function collapseRestTime(notes) {
    const ordered = [...(notes || [])].sort(byTime);
    let removed = 0;
    const collapsed = [];
    for (const note of ordered) {
        if (isRestNote(note)) {
            removed += Math.max(0, Number(note.duration) || 0);
            continue;
        }
        const startTime = (Number(note.startTime) || 0) - removed;
        collapsed.push({
            ...note,
            startTime: startTime < 0 ? 0 : startTime,
        });
    }
    return collapsed;
}
