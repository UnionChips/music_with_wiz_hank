import test from 'node:test';
import assert from 'node:assert/strict';
import { rangeForStep } from './lessonPractice.js';

const notes = [
    { id: 1, pitch: 'Eb4', startTime: 1200, duration: 833 },
    { id: 2, pitch: 'F4', startTime: 2033, duration: 833 },
    { id: 9, pitch: 'Eb5', startTime: 7864, duration: 833 },
    { id: 10, pitch: 'D5', startTime: 8697, duration: 833 },
];

test('a practice step loops from the first note through the end note', () => {
    const range = rangeForStep(notes, {
        id: 'hook',
        startNote: 1,
        endNote: 9,
        tempo: 48,
    });
    assert.deepEqual(range, { startTime: 1200, endTime: 8697, tempo: 48 });
});

test('a missing step does not invent a range', () => {
    assert.equal(rangeForStep(notes, null), null);
    assert.equal(
        rangeForStep(notes, { startNote: 1, endNote: 99, tempo: 66 }),
        null,
    );
});
