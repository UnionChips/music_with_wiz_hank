import { placementForMidi } from './fingerboard.js';
import { describeFrequency, noteToMidi } from './notes.js';
import { MODE_LESSON, MODE_OFF, MODE_TUNE, pitchFlags } from './protocol.js';

export function readingFromHz(
    frequencyHz,
    { confidence = 1, valid = true, sequence = 0 } = {},
) {
    const described = describeFrequency(frequencyHz);
    const usable = Boolean(valid) && described.midi > 0 && frequencyHz > 0;
    const place = usable ? placementForMidi(described.midi) : null;
    const frame = {
        version: 1,
        midi: usable ? described.midi : 0,
        cents: usable ? described.cents : 0,
        confidence: Math.max(
            0,
            Math.min(100, Math.round((confidence || 0) * 100)),
        ),
        frequencyHz: usable ? frequencyHz : 0,
        stringIndex: place ? place.stringIndex : 255,
        note: usable ? described.note : '',
        sequence: sequence & 0xffff,
        valid: usable,
    };
    frame.flags = pitchFlags(frame);
    frame.inTune = Boolean(frame.flags & 0x02);
    frame.flat = Boolean(frame.flags & 0x04);
    frame.sharp = Boolean(frame.flags & 0x08);
    return frame;
}

export function readingFromDetection(detection, sequence = 0) {
    return readingFromHz(detection?.frequencyHz || 0, {
        confidence: detection?.confidence || 0,
        valid: Boolean(detection?.valid),
        sequence,
    });
}

export function offCommand() {
    return {
        mode: MODE_OFF,
        midi: 0,
        stringIndex: 255,
        semitone: 255,
        r: 0,
        g: 0,
        b: 0,
        flags: 0,
        note: '',
    };
}

export function tuneCommand() {
    return {
        mode: MODE_TUNE,
        midi: 0,
        stringIndex: 255,
        semitone: 255,
        r: 0,
        g: 0,
        b: 0,
        flags: 0,
        note: '',
    };
}

export function lessonCommand(pitch, studioString) {
    const midi = noteToMidi(pitch);
    if (midi == null) return null;
    const place = placementForMidi(midi, { studioString });
    return {
        mode: MODE_LESSON,
        midi,
        stringIndex: place ? place.stringIndex : 255,
        semitone: place ? place.semitone : 255,
        r: 0,
        g: 0,
        b: 0,
        flags: 0,
        note: String(pitch),
    };
}

export function commandForMode(mode, target) {
    if (mode === 'off') return offCommand();
    if (mode === 'tune') return tuneCommand();
    if (!target?.pitch) {
        return { ...offCommand(), mode: MODE_LESSON };
    }
    return (
        lessonCommand(target.pitch, target.studioString) || {
            ...offCommand(),
            mode: MODE_LESSON,
        }
    );
}
