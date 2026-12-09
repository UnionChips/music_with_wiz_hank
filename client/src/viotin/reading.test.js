import test from 'node:test';
import assert from 'node:assert/strict';
import { lessonCommand } from './reading.js';
import { describeBluetoothSupport } from './bluetooth.js';

test('a lesson command uses the studio string when it fits', () => {
    const openA = lessonCommand('A4', 1);
    assert.equal(openA.midi, 69);
    assert.equal(openA.stringIndex, 2);
    assert.equal(openA.semitone, 0);
    assert.equal(openA.note, 'A4');

    const onD = lessonCommand('A4', 2);
    assert.equal(onD.stringIndex, 1);
    assert.equal(onD.semitone, 7);

    const e7 = lessonCommand('E7');
    assert.equal(e7.stringIndex, 3);
    assert.equal(e7.semitone, 24);
    assert.equal(lessonCommand('rest'), null);
});

test('bluetooth support explains browsers that cannot connect', () => {
    assert.deepEqual(
        describeBluetoothSupport({ bluetooth: { requestDevice() {} } }),
        { ok: true, message: '' },
    );
    const iphone = describeBluetoothSupport({
        userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)',
    });
    assert.equal(iphone.ok, false);
    assert.match(iphone.message, /iPhone and iPad/);
    const desktop = describeBluetoothSupport({
        userAgent: 'Mozilla/5.0 Firefox',
    });
    assert.equal(desktop.ok, false);
    assert.match(desktop.message, /Chrome or Edge/);
});
