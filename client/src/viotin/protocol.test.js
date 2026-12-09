import test from 'node:test';
import assert from 'node:assert/strict';
import {
    bytesToHex,
    decodeDeviceInfo,
    decodeLedCommand,
    decodePitch,
    encodeDeviceInfo,
    encodeLedCommand,
    encodePitch,
    pitchFlags,
} from './protocol.js';

test('A4 pitch bytes match the firmware vector', () => {
    const bytes = encodePitch({
        valid: true,
        midi: 69,
        cents: 0,
        confidence: 90,
        frequencyHz: 440,
        stringIndex: 2,
        flags: 0x03,
        note: 'A4',
        sequence: 7,
    });
    assert.equal(bytesToHex(bytes), '0145005a0000dc43020341340000000000000700');
    const decoded = decodePitch(bytes);
    assert.equal(decoded.midi, 69);
    assert.equal(decoded.cents, 0);
    assert.equal(decoded.confidence, 90);
    assert.equal(decoded.frequencyHz, 440);
    assert.equal(decoded.stringIndex, 2);
    assert.equal(decoded.flags, 0x03);
    assert.equal(decoded.note, 'A4');
    assert.equal(decoded.sequence, 7);
    assert.equal(decoded.valid, true);
    assert.equal(decoded.inTune, true);
});

test('an invalid pitch clears the note and the valid flag', () => {
    const bytes = encodePitch({
        valid: false,
        midi: 69,
        cents: 4,
        confidence: 10,
        frequencyHz: 440,
        stringIndex: 2,
        flags: 0x01,
        note: 'A4',
        sequence: 1,
    });
    assert.equal(bytes[1], 0);
    assert.equal(bytes[9], 0);
    assert.equal(bytes[10], 0);
    assert.equal(decodePitch(bytes).valid, false);
});

test('C5 lesson command matches the firmware vector', () => {
    const bytes = encodeLedCommand({
        mode: 2,
        midi: 72,
        stringIndex: 2,
        semitone: 3,
        r: 0,
        g: 0,
        b: 0,
        flags: 0,
        note: 'C5',
    });
    assert.equal(bytesToHex(bytes), '01024802030000000043350000000000');
    const decoded = decodeLedCommand(bytes);
    assert.equal(decoded.mode, 2);
    assert.equal(decoded.modeName, 'lesson');
    assert.equal(decoded.midi, 72);
    assert.equal(decoded.stringIndex, 2);
    assert.equal(decoded.semitone, 3);
    assert.equal(decoded.note, 'C5');
});

test('tune command asks the violin to follow the played note', () => {
    const decoded = decodeLedCommand(
        encodeLedCommand({
            mode: 1,
            midi: 0,
            stringIndex: 255,
            semitone: 255,
            note: '',
        }),
    );
    assert.equal(decoded.modeName, 'tune');
    assert.equal(decoded.stringIndex, 255);
    assert.equal(decoded.semitone, 255);
});

test('device info matches the firmware vector', () => {
    const bytes = encodeDeviceInfo({
        batteryPercent: 255,
        batteryMv: 0,
        firmware: '0.1.0',
        stringCount: 4,
        semitonesPerString: 25,
        stringLengthMm: 328,
        ledOrder: 0,
        ledCount: 100,
    });
    assert.equal(bytesToHex(bytes), '01ff0000302e312e300000000000041948010064');
    const info = decodeDeviceInfo(bytes);
    assert.equal(info.batteryPercent, 255);
    assert.equal(info.batteryMv, 0);
    assert.equal(info.firmware, '0.1.0');
    assert.equal(info.stringCount, 4);
    assert.equal(info.semitonesPerString, 25);
    assert.equal(info.stringLengthMm, 328);
    assert.equal(info.ledOrder, 0);
    assert.equal(info.ledCount, 100);
});

test('short packets are rejected', () => {
    assert.equal(decodePitch(new Uint8Array(4)), null);
    assert.equal(decodeLedCommand(new Uint8Array(4)), null);
    assert.equal(decodeDeviceInfo(new Uint8Array(4)), null);
});

test('cents flags use a five-cent window', () => {
    assert.equal(pitchFlags({ valid: true, cents: 0 }), 0x03);
    assert.equal(pitchFlags({ valid: true, cents: 5 }), 0x03);
    assert.equal(pitchFlags({ valid: true, cents: -5 }), 0x03);
    assert.equal(pitchFlags({ valid: true, cents: -6 }), 0x05);
    assert.equal(pitchFlags({ valid: true, cents: 6 }), 0x09);
    assert.equal(pitchFlags({ valid: false, cents: 0 }), 0);
});
