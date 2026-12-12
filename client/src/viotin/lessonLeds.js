import { SEMITONES_PER_STRING, ledIndex } from './fingerboard.js';
import { lessonCommand } from './reading.js';

// The fingerboard map has 25 positions per string: semitones 0 through 24.
// LED index is string * 25 + semitone. Semitone 24 is a real LED (two
// octaves up). Treating the board as 24 positions would drop that LED.
// This file does not change the 25-vs-24 count.
export const LED_POSITIONS_PER_STRING = SEMITONES_PER_STRING;

export function ledSequenceForNotes(notes) {
    return (notes || [])
        .filter(
            (note) =>
                note &&
                note.pitch &&
                note.pitch !== 'rest' &&
                note.role !== 'rest',
        )
        .map((note) => {
            const command = lessonCommand(note.pitch, note.string);
            if (!command || command.semitone === 255) return null;
            return {
                id: note.id,
                pitch: note.pitch,
                midi: command.midi,
                stringIndex: command.stringIndex,
                semitone: command.semitone,
                index: ledIndex(command.stringIndex, command.semitone),
                mode: command.mode,
            };
        });
}
