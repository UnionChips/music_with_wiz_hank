import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const engineUrl = pathToFileURL(
    path.join(path.dirname(fileURLToPath(import.meta.url)), 'SoundEngine'),
).href;

const loadEngine = async () => import(`${engineUrl}?t=${Date.now()}-${Math.random()}`);

test('default lesson volume is 51 on the 0–100 scale', async () => {
    const { DEFAULT_VOLUME_PERCENT, getMasterVolume } = await loadEngine();

    assert.equal(DEFAULT_VOLUME_PERCENT, 51);
    assert.equal(getMasterVolume(), 0.51);
});

test('setMasterVolume maps slider percent onto 0.0–1.0 gain', async () => {
    const { setMasterVolume, getMasterVolume } = await loadEngine();

    setMasterVolume(51);
    assert.equal(getMasterVolume(), 0.51);

    setMasterVolume(0);
    assert.equal(getMasterVolume(), 0);

    setMasterVolume(100);
    assert.equal(getMasterVolume(), 1);
});

test('fresh audio context initializes master gain at 0.51', async () => {
    const createdGains = [];

    class FakeAudioContext {
        constructor() {
            this.currentTime = 0;
            this.state = 'running';
            this.destination = {};
        }

        createGain() {
            const gainNode = {
                gain: {
                    value: 1,
                    setTargetAtTime() {},
                },
                connect() {},
            };
            createdGains.push(gainNode);
            return gainNode;
        }

        resume() {
            return Promise.resolve();
        }
    }

    globalThis.window = {
        AudioContext: FakeAudioContext,
        webkitAudioContext: FakeAudioContext,
    };

    const { resumeAudio, getMasterVolume } = await loadEngine();
    await resumeAudio();

    assert.equal(getMasterVolume(), 0.51);
    assert.equal(createdGains[0].gain.value, 0.51);
});

test('lesson volume slider initializes from the shared default', () => {
    const heroSource = readFileSync(
        path.join(path.dirname(fileURLToPath(import.meta.url)), '../components/ViolinGuitarHero.jsx'),
        'utf8',
    );

    assert.match(heroSource, /useState\(DEFAULT_VOLUME_PERCENT\)/);
    assert.match(heroSource, /aria-label="Volume"/);
    assert.match(heroSource, /\{volume\}%/);
});
