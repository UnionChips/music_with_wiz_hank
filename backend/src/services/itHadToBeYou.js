/**
 * It Had to Be You — music by Isham Jones, lyrics by Gus Kahn (1924).
 * Public domain in the United States since 1 January 2020.
 *
 * Voice staff only, from the 1924 Jerome H. Remick & Co. printing
 * (New York and Detroit, plate 703-4, G major, 4/4, Moderato).
 * The Connecticut College copy is the scan:
 * https://commons.wikimedia.org/wiki/File:It_Had_to_Be_You_(1924)_sheet_music.pdf
 * Ukulele grids and the piano staves are not notes.
 *
 * This file is the phrases whose noteheads were measured on that voice
 * staff. It is not the full 32-bar refrain. Bars that were not finished
 * are left out rather than guessed. The MusicXML is the note source.
 *
 * Entered, in refrain order, with the unread music skipped:
 *   Sheet bars 1–2 — "It had to be you" / the answer.
 *   "I wan-der'd a-round" — one bar. The tied B after "-round" is not entered.
 *   "Might nev-er be cross" — the B after "cross" is the tied quarter in this bar.
 *   Closing "It had to be you" — the note after the held "you" is not entered.
 *
 * Still unread, so not in the file: "And fin-al-ly found", "The some-bod-y who",
 * "Could make me be true" / "could make me be blue" (pitches seen, durations
 * do not yet fill a bar), "And e-ven be glad", "Just to be sad", "Thinking of you",
 * "Some oth-ers I've seen", "Might nev-er be mean", "Or try to be boss",
 * "But they would-n't do", "For no-bod-y else", and "Won-der-ful you".
 */

const fs = require('fs');
const path = require('path');
const { parseMusicXml } = require('./musicxml');

const Q = 833;
const LEAD_IN = 1200;
const SCORE = path.join(__dirname, '../../../songs/it-had-to-be-you.musicxml');

const FINGER = {
    D4: ['2', 0],
    E4: ['2', 1],
    'F#4': ['2', 2.5],
    G4: ['2', 3],
    A4: ['1', 0],
    B4: ['1', 1],
    C5: ['1', 2],
    D5: ['1', 3],
    E5: ['0', 0],
};

function fingerFor(pitch) {
    const placed = FINGER[pitch];
    if (!placed) throw new Error(`No Viotin fingering for ${pitch}`);
    return { string: placed[0], finger: placed[1] };
}

function loadScore() {
    return parseMusicXml(fs.readFileSync(SCORE, 'utf8'));
}

function buildItHadToBeYou() {
    const score = loadScore();
    if (score.beatsPerBar !== 4 || score.quartersPerBeat !== 1) {
        throw new Error('It Had to Be You is 4/4');
    }

    let cursor = 0;
    let id = 1;
    const notes = score.events.map((event) => {
        const startTime = Math.round(LEAD_IN + cursor * Q);
        cursor += event.quarters;
        const endTime = Math.round(LEAD_IN + cursor * Q);
        const isRest = event.pitch === 'rest';
        const placed = isRest ? null : fingerFor(event.pitch);
        return {
            id: id++,
            string: isRest ? '2' : placed.string,
            pitch: isRest ? 'rest' : event.pitch,
            finger: isRest ? 0 : placed.finger,
            startTime,
            duration: endTime - startTime,
            lyric: event.lyric || '',
            bar: event.bar,
            role: isRest ? 'rest' : 'melody',
        };
    });

    const sums = {};
    for (const event of score.events) {
        sums[event.bar] = (sums[event.bar] || 0) + event.quarters;
    }
    for (const [bar, sum] of Object.entries(sums)) {
        if (Math.abs(sum - 4) > 1e-6) {
            throw new Error(`Bar ${bar} sums to ${sum} quarters, not 4`);
        }
    }

    const firstOf = (bar) => notes.find((note) => note.bar === bar);
    const lastOf = (bar) => notes.filter((note) => note.bar === bar).at(-1);
    const opening = firstOf(1);
    const openingEnd = lastOf(2);
    const wandered = firstOf(3);
    const wanderedEnd = lastOf(3);
    const last = notes[notes.length - 1];

    return {
        id: 'it-had-to-be-you',
        instrument: 'viotin',
        title: 'It Had to Be You',
        shortTitle: 'It Had to Be You',
        composer: 'Isham Jones / Gus Kahn',
        key: 'G major',
        defaultTempo: 40,
        description:
            'Public-domain voice melody from the 1924 Jerome H. Remick sheet, G major, 4/4. Measured phrases only. The rest of the 32-bar refrain is not entered.',
        timeSignature: '4/4',
        techniques: [
            'first position',
            'string crossing',
            'eighth notes',
            'ties',
        ],
        chartSummary:
            'G major · 4/4 · quarter = 40 · measured refrain phrases · melody and lyrics',
        chartBlurb:
            'Melody and lyrics from the 1924 voice staff. No chord symbols. Unread bars are left out.',
        sections: [
            {
                id: 'opening',
                label: 'Chorus',
                title: 'It had to be you (sheet bars 1–2)',
                bars: [1, 2],
                startNote: opening.id,
                startTime: opening.startTime,
            },
            {
                id: 'wandered',
                label: 'Wandered',
                title: "I wan-der'd a-round",
                bars: [3, 3],
                startNote: wandered.id,
                startTime: wandered.startTime,
            },
            {
                id: 'cross',
                label: 'Cross',
                title: 'Might nev-er be cross',
                bars: [4, 4],
                startNote: firstOf(4).id,
                startTime: firstOf(4).startTime,
            },
            {
                id: 'close',
                label: 'Close',
                title: 'It had to be you (closing phrase)',
                bars: [5, 5],
                startNote: firstOf(5).id,
                startTime: firstOf(5).startTime,
            },
        ],
        notes,
        lesson: {
            slowTempo: 28,
            balladTempo: 40,
            fullTempoLabel: 'Lesson tempo',
            steps: [
                {
                    id: 'hook',
                    title: '1. It had to be you',
                    hint: 'Sheet bars 1–2. D E D E, then F# held.',
                    startNote: opening.id,
                    endNote: openingEnd.id,
                    tempo: 28,
                },
                {
                    id: 'wandered',
                    title: "2. I wan-der'd a-round",
                    hint: 'G, F#, G, A, then B dotted quarter.',
                    startNote: wandered.id,
                    endNote: wanderedEnd.id,
                    tempo: 28,
                },
                {
                    id: 'phrases',
                    title: '3. Measured phrases',
                    startNote: opening.id,
                    endNote: last.id,
                    tempo: 40,
                },
            ],
        },
        tutorial: {
            sectionTitle: 'Melody from the 1924 voice staff',
            level: 'G major · 4/4 · quarter = 40',
            steps: [
                'Sheet bar 1 is five notes: It D, had E, to D, be E, you F# held. D and E are on the D string. F# is a high 2 on D.',
                "I wan-der'd a-round starts on G (3 on D). wan- is F#, then G, A (open A), and -round is a dotted quarter on B (1 on A).",
                'The G major scale is its own loop, G3 up to G4 and back. Unread refrain bars are not in this lesson.',
            ],
            hankNotes: {
                title: "Hank's notes",
                label: "I wan-der'd a-round",
                startNote: wandered.id,
                endNote: wanderedEnd.id,
                tempo: 40,
                practiceTempo: 28,
                why: 'The F# on wan- is a high 2 on D, then the phrase crosses to the open A and holds B. The dotted quarter is the long note.',
            },
            attribution:
                'Music by Isham Jones, lyrics by Gus Kahn. Voice staff of the 1924 Jerome H. Remick & Co. printing, plate 703-4.',
            sourceUrl:
                'https://commons.wikimedia.org/wiki/File:It_Had_to_Be_You_(1924)_sheet_music.pdf',
            sourcePageUrl:
                'https://digitalcommons.conncoll.edu/sheetmusic/1789/',
            license: 'Public domain in the United States (published 1924)',
            licenseUrl:
                'https://commons.wikimedia.org/wiki/File:It_Had_to_Be_You_(1924)_sheet_music.pdf',
            changes:
                'Melody and lyrics only, G major, 4/4. These are the phrases measured off the voice-staff noteheads. The rest of the refrain is omitted. No chord symbols. Fingered in first position. Quarter = 40. Slow practice is 28.',
        },
    };
}

module.exports = {
    FINGER,
    fingerFor,
    loadScore,
    itHadToBeYou: buildItHadToBeYou(),
};
