import test from 'node:test';
import assert from 'node:assert/strict';
import {
    hankTalkingFromLocation,
    speechHoldMs,
} from './hankTalking.js';

test('hankTalking query and hash flags turn the preview swap on', () => {
    assert.equal(hankTalkingFromLocation('?hankTalking=1', '#clair-de-lune'), true);
    assert.equal(hankTalkingFromLocation('', '#clair-de-lune?hankTalking=1'), true);
    assert.equal(hankTalkingFromLocation('?hankTalking=true', ''), true);
    assert.equal(hankTalkingFromLocation('?hankTalking=0', '#clair-de-lune'), false);
    assert.equal(hankTalkingFromLocation('', '#clair-de-lune'), false);
});

test('speech hold lasts long enough to read a short Hank reply', () => {
    assert.equal(speechHoldMs('Hi'), 1600);
    assert.ok(speechHoldMs('one two three four five six seven eight') > 1600);
    assert.equal(speechHoldMs('word '.repeat(80)), 12000);
});
