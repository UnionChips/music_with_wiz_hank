/**
 * It Had to Be You — music by Isham Jones, lyrics by Gus Kahn (1924).
 * Public domain in the United States since 1 January 2020.
 *
 * The notes are the Vln 1 staff of the two-violin sheet Stum marked as
 * the source (Words by Gus Kahn, Music by Isham Jones, Copyright 1924,
 * engraved 13 Apr 2019, quarter = 120, one sharp, 4/4). Vln 2 is not
 * used. No chord names.
 *
 * The song itself is the 1924 Jerome H. Remick & Co. piece (New York and
 * Detroit, plate 703-4):
 * https://commons.wikimedia.org/wiki/File:It_Had_to_Be_You_(1924)_sheet_music.pdf
 *
 * Bar 1 is the printed anacrusis (3 quarters). The engraving's bar
 * numbers start at the first full bar, so a printed number is this
 * file's bar number minus 1. A curve onto the same pitch is a tie and
 * the tied note has no new syllable. A curve onto a new pitch is a slur.
 *
 * Two bars are short of 4 because that is all the ink shows, and they
 * are not padded:
 *   Bar 31 (printed 30) is a quarter and a half, 3 quarters.
 *   Bar 32 (printed 31, first ending) is a half note and a quarter rest.
 * Bar 33 is the printed 3/4 bar and sums to 3. Bar 34 is the second
 * ending back in 4/4.
 */

const fs = require('fs');
const path = require('path');
const { parseMusicXml } = require('./musicxml');
const { preferredFingering } = require('./violinFingering');

const Q = 833;
const LEAD_IN = 1200;
const SCORE = path.join(__dirname, '../../../songs/it-had-to-be-you.musicxml');

// Quarter lengths taken off the sheet. Anything else is a mistake.
const QUARTERS = { 1: 3, 31: 3, 32: 3, 33: 3 };

function fingerFor(pitch) {
    const placed = preferredFingering(pitch);
    if (!placed) throw new Error(`No Viotin fingering for ${pitch}`);
    return placed;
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
        const expected = QUARTERS[bar] == null ? 4 : QUARTERS[bar];
        if (Math.abs(sum - expected) > 1e-6) {
            throw new Error(
                `Bar ${bar} sums to ${sum} quarters, expected ${expected}`,
            );
        }
    }

    const firstOf = (bar) => notes.find((note) => note.bar === bar);
    const lastOf = (bar) => notes.filter((note) => note.bar === bar).at(-1);
    const opening = firstOf(1);
    const openingEnd = lastOf(2);
    const wandered = firstOf(5);
    const wanderedEnd = lastOf(6);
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
            'Vln 1 melody and lyrics from the two-violin sheet, G major, 4/4, from the pickup through the second ending.',
        timeSignature: '4/4',
        techniques: [
            'first position',
            'string crossing',
            'eighth notes',
            'ties',
        ],
        chartSummary:
            'G major · 4/4 · quarter = 40 · 34 bars · melody and lyrics',
        chartBlurb: 'Vln 1 melody and lyrics. No chord symbols.',
        sections: [
            {
                id: 'a',
                label: 'A',
                title: 'It had to be you (bars 1–8)',
                bars: [1, 8],
                startNote: opening.id,
                startTime: opening.startTime,
            },
            {
                id: 'a2',
                label: 'A',
                title: 'Could make me be true (bars 9–16)',
                bars: [9, 16],
                startNote: firstOf(9).id,
                startTime: firstOf(9).startTime,
            },
            {
                id: 'b',
                label: 'B',
                title: "Some oth-ers I've seen (bars 17–24)",
                bars: [17, 24],
                startNote: firstOf(17).id,
                startTime: firstOf(17).startTime,
            },
            {
                id: 'a3',
                label: 'A',
                title: 'Gave me a thrill (bars 25–34)',
                bars: [25, 34],
                startNote: firstOf(25).id,
                startTime: firstOf(25).startTime,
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
                    hint: 'Pickup: D quarter, E dotted eighth, D sixteenth, E quarter. Then F# whole.',
                    startNote: opening.id,
                    endNote: openingEnd.id,
                    tempo: 28,
                },
                {
                    id: 'wandered',
                    title: "2. I wan-der'd a-round",
                    hint: 'G#, then A and G eighths, A quarter, and B dotted quarter.',
                    startNote: wandered.id,
                    endNote: wanderedEnd.id,
                    tempo: 28,
                },
                {
                    id: 'phrases',
                    title: '3. All 34 bars',
                    startNote: opening.id,
                    endNote: last.id,
                    tempo: 40,
                },
            ],
        },
        tutorial: {
            sectionTitle: 'Vln 1 melody',
            level: 'G major · 4/4 · quarter = 40',
            steps: [
                'The pickup is D, E, D, E on the D string: quarter, dotted eighth, sixteenth, quarter. You is F#, a high 2 on D, held for the whole bar.',
                "I wan-der'd a-round starts on G# (3.5 on D). wan- is open A, -der'd is G, a- is A, and -round is a dotted quarter on B (1 on A).",
                'The G major scale is its own loop, G3 up to G4 and back. The second ending is the final you, a dotted half on G.',
            ],
            hankNotes: {
                title: "Hank's notes",
                label: "I wan-der'd a-round",
                startNote: wandered.id,
                endNote: wanderedEnd.id,
                tempo: 40,
                practiceTempo: 28,
                why: 'I is G#, a high 3 on D. The phrase then crosses to the open A and holds B for the dotted quarter on -round.',
            },
            attribution:
                'Music by Isham Jones, lyrics by Gus Kahn. Vln 1 of the two-violin sheet (Copyright 1924, engraved 13 Apr 2019). The song is the 1924 Jerome H. Remick & Co. piece, plate 703-4.',
            sourceUrl:
                'https://commons.wikimedia.org/wiki/File:It_Had_to_Be_You_(1924)_sheet_music.pdf',
            sourcePageUrl:
                'https://digitalcommons.conncoll.edu/sheetmusic/1789/',
            license: 'Public domain in the United States (published 1924)',
            licenseUrl:
                'https://commons.wikimedia.org/wiki/File:It_Had_to_Be_You_(1924)_sheet_music.pdf',
            changes:
                'Vln 1 melody and lyrics only, G major, from the pickup through the second ending. No chord symbols. Fingered with the shared first-position map. Quarter = 40. Slow practice is 28. Bar 1 is the 3-beat anacrusis. Bar 31 is a quarter plus a half (3). Bar 32, the first ending, is a half note and a quarter rest. Bar 33 is the printed 3/4 bar.',
        },
    };
}

module.exports = {
    fingerFor,
    loadScore,
    itHadToBeYou: buildItHadToBeYou(),
};
