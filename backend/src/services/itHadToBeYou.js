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
 * The MusicXML is the whole refrain in order, 32 bars, counted from the
 * chorus downbeat. Every bar sums to 4 quarters. Ties that cross a barline
 * are the next bar's notes. Piano staves and ukulele grids are not notes.
 *
 * A few durations were set so a bar would sum to 4 when the scan did not
 * show a dot or a rest clearly. Those are named in the lesson blurb:
 *   Bar 3 — "It" is a dotted quarter. The dot is not clear on the scan.
 *   Bar 6 — "-ly" is a quarter. It is printed as an eighth.
 *   Bar 19 — "mean" is A4. A sharp is printed; it may be G#4.
 *   Bar 28 — "still" is a half, then a half rest. The rest is the empty
 *   staff before the closing "It had to be you."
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
    const wandered = firstOf(5);
    const wanderedEnd = lastOf(5);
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
            'Public-domain voice melody from the 1924 Jerome H. Remick sheet, G major, 4/4, 32 bars from the chorus downbeat through the final you.',
        timeSignature: '4/4',
        techniques: [
            'first position',
            'string crossing',
            'eighth notes',
            'ties',
        ],
        chartSummary:
            'G major · 4/4 · quarter = 40 · 32 bars · melody and lyrics',
        chartBlurb:
            'Melody and lyrics from the 1924 voice staff. No chord symbols.',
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
                title: 'Gave me a thrill (bars 25–32)',
                bars: [25, 32],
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
                    title: '3. All 32 bars',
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
                'The G major scale is its own loop, G3 up to G4 and back. Bar 32 is the final you, a whole note.',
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
                'Melody and lyrics only, G major, 4/4, 32 bars from the chorus downbeat. No chord symbols. Fingered in first position. Quarter = 40. Slow practice is 28. Bar 3, bar 6, bar 19, and bar 28 are the spots to check against the scan.',
        },
    };
}

module.exports = {
    FINGER,
    fingerFor,
    loadScore,
    itHadToBeYou: buildItHadToBeYou(),
};
