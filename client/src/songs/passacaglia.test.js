import test from 'node:test';
import assert from 'node:assert/strict';
import {
    PASSACAGLIA_NOTES,
    PASSACAGLIA_SECTIONS,
} from './passacaglia.js';

test('Passacaglia flats use their half-finger positions', () => {
    const ebNotes = PASSACAGLIA_NOTES.filter((note) => note.note === 'Eb');
    const gStringBbNotes = PASSACAGLIA_NOTES.filter(
        (note) => note.note === 'Bb' && note.string === 'G',
    );
    const aStringBbNotes = PASSACAGLIA_NOTES.filter(
        (note) => note.note === 'Bb' && note.string === 'A',
    );
    const eStringFNotes = PASSACAGLIA_NOTES.filter(
        (note) => note.note === 'F' && note.string === 'E',
    );

    assert.ok(ebNotes.length > 0);
    assert.ok(
        ebNotes.every((note) => note.string === 'D' && note.finger === 0.5),
    );
    assert.ok(gStringBbNotes.length > 0);
    assert.ok(gStringBbNotes.every((note) => note.finger === 1.5));
    assert.ok(aStringBbNotes.length > 0);
    assert.ok(aStringBbNotes.every((note) => note.finger === 0.5));
    assert.ok(eStringFNotes.length > 0);
    assert.ok(eStringFNotes.every((note) => note.finger === 0.5));

    const dStringFNotes = PASSACAGLIA_NOTES.filter(
        (note) => note.note === 'F' && note.string === 'D',
    );
    assert.ok(dStringFNotes.length > 0);
    assert.ok(dStringFNotes.every((note) => note.finger === 1.5));
});

test('Passacaglia section cues align with the written note onsets', () => {
    const sectionStartIds = [1, 9, 17, 33, 49, 71, 103, 111, 143, 151];
    const sectionTimes = PASSACAGLIA_SECTIONS.slice(1).map(
        (section) => section.time,
    );
    const noteStartTimes = sectionStartIds.slice(1).map(
        (id) => PASSACAGLIA_NOTES[id - 1].targetTime,
    );

    assert.deepEqual(sectionTimes, noteStartTimes);
});
