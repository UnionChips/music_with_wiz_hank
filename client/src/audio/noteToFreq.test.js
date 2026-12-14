import test from 'node:test';
import assert from 'node:assert/strict';
import { noteToFreq } from './noteToFreq.js';

const close = (actual, expected) => {
    assert.ok(Math.abs(actual - expected) < 0.05, `${actual} vs ${expected}`);
};

test('flat spellings match their enharmonic sharps', () => {
    close(noteToFreq('Gb4'), noteToFreq('F#4'));
    close(noteToFreq('Ab4'), noteToFreq('G#4'));
    close(noteToFreq('Bb4'), noteToFreq('A#4'));
    close(noteToFreq('Db4'), noteToFreq('C#4'));
    close(noteToFreq('Cb5'), noteToFreq('B4'));
    close(noteToFreq('A4'), 440);
    close(noteToFreq('E4'), 329.63);
    close(noteToFreq('D4'), 293.66);
});
