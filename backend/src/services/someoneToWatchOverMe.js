/**
 * Someone to Watch Over Me — George Gershwin / Ira Gershwin (1926).
 * Public domain in the United States as of 1 January 2022.
 *
 * Melody and lyrics only, read from songs/someone-to-watch-over-me.musicxml.
 * That file is Stum's Eb-major cut-time lead sheet (verse, then refrain
 * sections A, B, and C). Chord symbols are not in the file.
 *
 * Cut time: the half note is the beat at 66. A written quarter is half
 * a beat. "I" in "I hope" is Eb5, high 3 on A.
 *
 * Every note sits in first position on G3 D4 A4 E5. Lowest is Eb4,
 * highest is F5.
 */

const fs = require('fs');
const path = require('path');
const { parseMusicXml } = require('./musicxml');

const Q = 833;
const LEAD_IN = 1200;

const SCORE = parseMusicXml(
    fs.readFileSync(
        path.join(
            __dirname,
            '../../../songs/someone-to-watch-over-me.musicxml',
        ),
        'utf8',
    ),
);

const FINGER = {
    A4: ['1', 0],
    Ab4: ['2', 3.5],
    B4: ['1', 1],
    Bb4: ['1', 0.5],
    C5: ['1', 2],
    D5: ['1', 3],
    Eb4: ['2', 0.5],
    Eb5: ['1', 3.5],
    F4: ['2', 1.5],
    F5: ['0', 0.5],
    G4: ['2', 3],
};

function buildSomeoneToWatchOverMe() {
    const notes = [];
    const sections = [];
    let id = 1;
    let beat = 0;

    const sectionAt = [
        [1, 'verse', 'Verse', "Verse — There's a saying old", [1, 18]],
        [19, 'a', 'A', "A — There's a somebody", [19, 26]],
        [27, 'a-repeat', 'A', "A — I'm a little lamb", [27, 33]],
        [34, 'bridge', 'B', 'B — Although he may', [34, 42]],
        [43, 'c', 'C', "C — Won't you tell him", [43, 50]],
    ];

    const bars = [];
    for (const event of SCORE.events) {
        if (!bars[event.bar - 1]) bars[event.bar - 1] = [];
        bars[event.bar - 1].push(event);
    }

    bars.forEach((events, index) => {
        const bar = index + 1;
        const planned = sectionAt.find((item) => item[0] === bar);
        if (planned) {
            const [, sectionId, label, title, span] = planned;
            sections.push({
                id: sectionId,
                label,
                title,
                bars: span,
                startNote: id,
                startTime: Math.round(LEAD_IN + beat * Q),
            });
        }
        let sum = 0;
        events.forEach((event) => {
            sum += event.quarters;
            const beats = event.quarters / SCORE.quartersPerBeat;
            const isRest = event.pitch === 'rest';
            const fingering = isRest ? ['1', 0] : FINGER[event.pitch];
            if (!fingering)
                throw new Error(`Missing fingering for ${event.pitch}`);
            const [string, finger] = fingering;
            const startTime = Math.round(LEAD_IN + beat * Q);
            beat += beats;
            const endTime = Math.round(LEAD_IN + beat * Q);
            const note = {
                id: id++,
                string,
                pitch: isRest ? 'rest' : event.pitch,
                finger,
                startTime,
                duration: endTime - startTime,
                lyric: event.lyric || '',
                bar,
                role: isRest ? 'rest' : 'melody',
            };
            if (event.lyric2) note.lyric2 = event.lyric2;
            notes.push(note);
        });
        if (Math.abs(sum - 4) > 1e-6) {
            throw new Error(
                `Bar ${bar} sums to ${sum} written quarters, not 4`,
            );
        }
    });

    const last = notes[notes.length - 1];
    const refrain = notes.find(
        (note) => note.pitch === 'Eb4' && note.lyric === "There's",
    );
    const hookEnd = notes.find(
        (note) => note.bar === refrain.bar && note.lyric === "I'm",
    );
    const firstPhraseEnd = notes.filter((note) => note.bar <= 26).at(-1);

    return {
        id: 'someone-to-watch-over-me',
        instrument: 'viotin',
        title: 'Someone to Watch Over Me',
        shortTitle: 'Watch Over Me',
        composer: 'George Gershwin / Ira Gershwin',
        key: 'Eb major',
        defaultTempo: 66,
        description:
            'Public-domain verse and refrain from Stum\'s Eb lead sheet, cut time, half note at 66. Melody and lyrics only. "I" in "I hope" is Eb5.',
        timeSignature: '2/2',
        techniques: [
            'first position',
            'string crossing',
            'half finger',
            'slow ballad',
        ],
        chartSummary:
            'Eb major · cut time · half note = 66 · verse and refrain · melody and lyrics',
        chartBlurb: 'Melody and lyrics from the lead sheet. No chord symbols.',
        sections,
        notes,
        lesson: {
            slowTempo: 48,
            balladTempo: 66,
            steps: [
                {
                    id: 'hook',
                    title: "1. There's a somebody, slowly",
                    startNote: refrain.id,
                    endNote: hookEnd.id,
                    tempo: 48,
                },
                {
                    id: 'phrase',
                    title: '2. First A',
                    startNote: refrain.id,
                    endNote: firstPhraseEnd.id,
                    tempo: 56,
                },
                {
                    id: 'refrain',
                    title: '3. Verse and refrain',
                    startNote: 1,
                    endNote: last.id,
                    tempo: 66,
                },
            ],
        },
        tutorial: {
            sectionTitle: 'Melody from the lead sheet',
            level: 'Eb major · cut time · half note = 66',
            steps: [
                "Count the half note. The refrain starts after a quarter rest: There's (Eb), a (F), some- (G), bod- (Bb), y (C), I'm (Eb). Eb and F are on D, G is 3 on D, Bb is low 1 on A, C is 2 on A, the last Eb is high 3 on A.",
                '"I" in "I hope that he" is Eb5, high 3 on A, and "hope" stays on that Eb. The first "me" is G, 3 on D. The later "me" resolves to Eb, low 1 on D.',
                'The verse is the section before the refrain, with a second line of words under the same notes. Nothing in this melody sits outside the Viotin: Eb4 up to F5.',
            ],
            attribution:
                'Music by George Gershwin, lyrics by Ira Gershwin, from Oh, Kay! Melody and lyrics from the Eb lead sheet Stum supplied.',
            sourceUrl:
                'https://imslp.org/wiki/Someone_to_Watch_Over_Me_(Gershwin,_George)',
            sourcePageUrl:
                'https://commons.wikimedia.org/wiki/File:Someone_to_watch_over_me_(1926)_sheet_music.pdf',
            license: 'Public domain in the United States (published 1926)',
            licenseUrl:
                'https://imslp.org/wiki/Someone_to_Watch_Over_Me_(Gershwin,_George)',
            changes:
                'Verse and refrain melody with both lyric lines. No chord symbols. Fingered in first position. The half note is the lesson beat.',
        },
    };
}

module.exports = {
    FINGER,
    someoneToWatchOverMe: buildSomeoneToWatchOverMe(),
};
