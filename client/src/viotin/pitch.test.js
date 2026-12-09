import test from 'node:test';
import assert from 'node:assert/strict';
import { midiToHz, midiToNote, noteToMidi } from './notes.js';
import { detectPitch, sawWave, sineWave } from './pitch.js';
import { readingFromDetection } from './reading.js';

const SAMPLE_RATE = 48000;
const WINDOW = 4096;

function centsOff(actual, target) {
    return Math.abs(Math.round(1200 * Math.log2(actual / target)));
}

function checkTone(label, midi, wave, limit) {
    const target = midiToHz(midi);
    const samples = wave(target, SAMPLE_RATE, WINDOW);
    const detected = detectPitch(samples, SAMPLE_RATE);
    assert.equal(detected.valid, true, `${label} should be valid`);
    const off = centsOff(detected.frequencyHz, target);
    assert.ok(
        off <= limit,
        `${label} was ${detected.frequencyHz.toFixed(2)} Hz, ${off} cents from ${target.toFixed(2)}`,
    );
    const reading = readingFromDetection(detected);
    assert.equal(reading.note, midiToNote(midi), label);
    assert.equal(reading.midi, midi, label);
}

test('sine tones across the violin stay on the right note', () => {
    checkTone('G3', 55, sineWave, 5);
    checkTone('D4', 62, sineWave, 5);
    checkTone('A4', 69, sineWave, 5);
    checkTone('E5', 76, sineWave, 5);
    checkTone('A5', 81, sineWave, 5);
    checkTone('E6', 88, sineWave, 5);
    checkTone('B6', 95, sineWave, 8);
    checkTone('E7', 100, sineWave, 10);
});

test('sawtooth tones stay on the fundamental', () => {
    checkTone('saw D4', 62, sawWave, 8);
    checkTone('saw A4', 69, sawWave, 8);
    checkTone('saw E5', 76, sawWave, 8);
    checkTone('saw A5', 81, sawWave, 8);
});

test('a note fifteen cents sharp is still that note', () => {
    const hz = midiToHz(69) * 2 ** (15 / 1200);
    const reading = readingFromDetection(
        detectPitch(sineWave(hz, SAMPLE_RATE, WINDOW), SAMPLE_RATE),
    );
    assert.equal(reading.valid, true);
    assert.equal(reading.note, 'A4');
    assert.ok(Math.abs(reading.cents - 15) <= 4, `cents ${reading.cents}`);
    assert.equal(reading.sharp, true);
    assert.equal(reading.inTune, false);
});

test('silence is not a note', () => {
    const detected = detectPitch(new Float32Array(WINDOW), SAMPLE_RATE);
    assert.equal(detected.valid, false);
    assert.equal(readingFromDetection(detected).valid, false);
});

test('note names round-trip with the studio pitch helper', () => {
    assert.equal(noteToMidi('A4'), 69);
    assert.equal(noteToMidi('G3'), 55);
    assert.equal(noteToMidi('E7'), 100);
    assert.equal(noteToMidi('F#5'), noteToMidi('Gb5'));
    assert.equal(noteToMidi('Bb4'), noteToMidi('A#4'));
    assert.equal(noteToMidi('nope'), null);
    assert.equal(midiToNote(69), 'A4');
    assert.equal(midiToNote(55), 'G3');
    assert.equal(midiToNote(100), 'E7');
});
