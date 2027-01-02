import '../../test/domSetup.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import ViotinGuitarHero from './ViolinGuitarHero.jsx';
import { readFileSync } from 'node:fs';
import { collapseRestTime } from '../songs/runnerTimeline.js';

const REST_SONG = {
    id: 'rest-study',
    title: 'Rest Study',
    composer: 'Studio test',
    key: 'C major',
    timeSignature: '4/4',
    defaultTempo: 80,
    notes: [
        {
            id: 1,
            pitch: 'Eb4',
            string: 2,
            finger: 0.5,
            startTime: 1200,
            duration: 1249,
            lyric: 'gret.',
            role: 'melody',
        },
        {
            id: 2,
            pitch: 'rest',
            role: 'rest',
            startTime: 2449,
            duration: 417,
            lyric: '',
        },
        {
            id: 3,
            pitch: 'rest',
            role: 'rest',
            startTime: 2866,
            duration: 1666,
            lyric: '',
        },
        {
            id: 4,
            pitch: 'D5',
            string: 1,
            finger: 3,
            startTime: 4532,
            duration: 833,
            lyric: "I'd",
            role: 'melody',
        },
    ],
};

function playButton() {
    return [...document.querySelectorAll('button')].find((button) =>
        /Start Lesson|Pause/.test(button.textContent),
    );
}

async function press(key, target, init = {}) {
    let event;
    await act(async () => {
        event = new window.KeyboardEvent('keydown', {
            key,
            code: key === 'Escape' ? 'Escape' : 'Space',
            bubbles: true,
            cancelable: true,
            ...init,
        });
        (target || window).dispatchEvent(event);
        await new Promise((resolve) => {
            setTimeout(resolve, 0);
        });
    });
    return event;
}

async function withLesson(song, fn, onBack = () => {}) {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    await act(async () => {
        root.render(
            createElement(ViotinGuitarHero, { songData: song, onBack }),
        );
    });
    try {
        await fn();
    } finally {
        await act(async () => {
            root.unmount();
        });
        container.remove();
    }
}

test('the sheet thumbnail sits on the fretboard and opens the complete score', async () => {
    await withLesson(REST_SONG, async () => {
        const panel = document.querySelector('[data-testid="fretboard-panel"]');
        const thumbnail = panel.querySelector(
            '[data-testid="sheet-thumbnail"]',
        );
        assert.ok(thumbnail);
        assert.match(thumbnail.textContent, /Sheet/);
        assert.equal(document.querySelector('[role="dialog"]'), null);

        await act(async () => {
            thumbnail.click();
        });
        assert.match(playButton().textContent, /Start Lesson/);

        const dialog = document.querySelector('[role="dialog"]');
        assert.ok(dialog);
        assert.match(dialog.getAttribute('aria-label'), /Rest Study/);
        assert.match(dialog.textContent, /gret\./);
        assert.ok(dialog.querySelector('[data-pitch="rest"]'));
        assert.ok(dialog.textContent.includes("I'd"));

        const close = [...dialog.querySelectorAll('button')].find(
            (button) => button.textContent === 'Close',
        );
        await act(async () => {
            close.click();
        });
        assert.equal(document.querySelector('[role="dialog"]'), null);
    });
});

test('backdrop click and Escape close the sheet without toggling playback', async () => {
    await withLesson(REST_SONG, async () => {
        const thumbnail = document.querySelector(
            '[data-testid="sheet-thumbnail"]',
        );
        await act(async () => {
            thumbnail.click();
        });
        const backdrop = document.querySelector(
            '[data-testid="sheet-backdrop"]',
        );
        await act(async () => {
            backdrop.click();
        });
        assert.equal(document.querySelector('[role="dialog"]'), null);
        assert.match(playButton().textContent, /Start Lesson/);

        await act(async () => {
            thumbnail.click();
        });
        const escape = await press('Escape');
        assert.equal(escape.defaultPrevented, true);
        assert.equal(document.querySelector('[role="dialog"]'), null);
        assert.match(playButton().textContent, /Start Lesson/);
    });
});

test('spacebar toggles play and pause, including while the sheet is open', async () => {
    let backedOut = 0;
    await withLesson(
        REST_SONG,
        async () => {
            const first = await press(' ');
            assert.equal(first.defaultPrevented, true);
            assert.match(playButton().textContent, /Pause/);

            await press(' ');
            assert.match(playButton().textContent, /Start Lesson/);

            const changeSong = [...document.querySelectorAll('button')].find(
                (button) => button.textContent.includes('Change Song'),
            );
            changeSong.focus();
            await press(' ', changeSong);
            assert.equal(backedOut, 0);
            assert.match(playButton().textContent, /Pause/);

            const tempo = document.querySelector('[aria-label="Tempo"]');
            const tempoBefore = tempo.value;
            tempo.focus();
            await press(' ', tempo);
            assert.equal(tempo.value, tempoBefore);
            assert.match(playButton().textContent, /Start Lesson/);

            await act(async () => {
                document
                    .querySelector('[data-testid="sheet-thumbnail"]')
                    .click();
            });
            assert.ok(document.querySelector('[role="dialog"]'));
            await press(' ');
            assert.match(playButton().textContent, /Pause/);
            assert.ok(document.querySelector('[role="dialog"]'));
        },
        () => {
            backedOut += 1;
        },
    );
});

test('spacebar still types into text fields and contenteditable regions', async () => {
    await withLesson(REST_SONG, async () => {
        const input = document.getElementById('ask-wiz-hank');
        input.focus();
        const typed = await press(' ', input);
        assert.equal(typed.defaultPrevented, false);
        assert.match(playButton().textContent, /Start Lesson/);

        const area = document.createElement('textarea');
        document.body.appendChild(area);
        area.focus();
        const inArea = await press(' ', area);
        assert.equal(inArea.defaultPrevented, false);
        assert.match(playButton().textContent, /Start Lesson/);
        area.remove();

        const editable = document.createElement('div');
        editable.contentEditable = 'true';
        document.body.appendChild(editable);
        editable.focus();
        const inEditable = await press(' ', editable);
        assert.equal(inEditable.defaultPrevented, false);
        assert.match(playButton().textContent, /Start Lesson/);
        editable.remove();
    });
});

test('the fretboard seek range skips the written rest time', async () => {
    await withLesson(REST_SONG, async () => {
        const collapsed = collapseRestTime(REST_SONG.notes);
        const end = Math.max(
            ...collapsed.map((note) => note.startTime + note.duration),
        );
        const seek = document.querySelector('[aria-label="Song position"]');
        assert.equal(Number(seek.max), end);
        const originalEnd = Math.max(
            ...REST_SONG.notes.map((note) => note.startTime + note.duration),
        );
        assert.ok(end < originalEnd - 1500);
    });
});

test('the orb shows the live note in forest-green New Rocker and swaps smoke while Hank talks', async () => {
    await withLesson(REST_SONG, async () => {
        const headstock = document.querySelector(
            '[data-testid="viotin-headstock"]',
        );
        assert.equal(headstock.getAttribute('data-orb-smoke'), 'green');
        assert.equal(
            document.querySelector('[data-testid="orb-note-name"]'),
            null,
        );

        const seek = document.querySelector('[aria-label="Song position"]');
        const setSeek = Object.getOwnPropertyDescriptor(
            window.HTMLInputElement.prototype,
            'value',
        ).set;
        await act(async () => {
            setSeek.call(seek, '1300');
            seek.dispatchEvent(new window.Event('input', { bubbles: true }));
            seek.dispatchEvent(new window.Event('change', { bubbles: true }));
        });

        const orbNote = document.querySelector('[data-testid="orb-note-name"]');
        assert.equal(orbNote.textContent, 'Eb');
        assert.equal(orbNote.style.color, 'rgb(234, 179, 8)');
        assert.equal(
            document.querySelector('[data-testid="orb-note-accidental"]')
                .textContent,
            'b',
        );

        const liveDot = document.querySelector(
            '[data-testid="live-finger-dot"]',
        );
        assert.ok(liveDot);
        assert.equal(liveDot.style.backgroundColor, 'rgb(239, 68, 68)');
        assert.equal(liveDot.style.color, 'black');
        assert.equal(
            document.querySelector('[data-testid="live-note-label"]').style
                .backgroundColor,
            'rgb(255, 248, 223)',
        );

        const toggle = document.querySelector(
            '[data-testid="hank-talking-toggle"]',
        );
        await act(async () => {
            toggle.click();
        });
        assert.equal(headstock.getAttribute('data-orb-smoke'), 'gold');
        assert.equal(
            document.querySelector('[data-testid="orb-note-name"]').textContent,
            'Eb',
        );
        assert.equal(
            document.querySelector('[data-testid="orb-note-name"]').style.color,
            'rgb(34, 139, 34)',
        );
        assert.equal(liveDot.style.backgroundColor, 'rgb(239, 68, 68)');

        await act(async () => {
            toggle.click();
        });
        assert.equal(headstock.getAttribute('data-orb-smoke'), 'green');
        assert.equal(
            document.querySelector('[data-testid="orb-note-name"]').style.color,
            'rgb(234, 179, 8)',
        );
    });
});

test('the orb shows the current note spelling, including flats', async () => {
    const catalog = JSON.parse(
        readFileSync(new URL('../songs/staticCatalog.json', import.meta.url), 'utf8'),
    );
    const cases = [
        ['as-time-goes-by', (note) => note.lyric === 'still' && note.bar === 26, 'A'],
        ['as-time-goes-by', (note) => note.lyric === 'the' && note.bar === 26, 'G'],
        ['as-time-goes-by', (note) => note.pitch === 'Eb4', 'Eb'],
        ['clair-de-lune', (note) => note.pitch === 'Db5', 'Db'],
        ['someone-to-watch-over-me', (note) => note.pitch === 'Eb5', 'Eb'],
        ['sweet-lorraine', (note) => note.pitch === 'B4', 'B'],
    ];
    for (const [id, match, spelling] of cases) {
        const song = catalog.find((item) => item.id === id);
        const note = collapseRestTime(song.notes).find(match);
        assert.ok(note, `${id} ${spelling}`);
        await withLesson(song, async () => {
            const seek = document.querySelector('[aria-label="Song position"]');
            const setSeek = Object.getOwnPropertyDescriptor(
                window.HTMLInputElement.prototype,
                'value',
            ).set;
            const time = note.startTime + Math.min(30, Math.max(1, note.duration / 3));
            await act(async () => {
                setSeek.call(seek, String(Math.round(time)));
                seek.dispatchEvent(new window.Event('input', { bubbles: true }));
                seek.dispatchEvent(new window.Event('change', { bubbles: true }));
            });
            const orb = document.querySelector('[data-testid="orb-note-name"]');
            assert.equal(orb.textContent, spelling, `${id} ${note.pitch}`);
            assert.equal(
                document.querySelector('[data-testid="live-note-label"]').textContent,
                spelling,
            );
        });
    }
});
