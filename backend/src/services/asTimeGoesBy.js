/**
 * As Time Goes By — Herman Hupfeld (1931).
 * Public domain in the United States as of 1 January 2027.
 *
 * Refrain only. The introductory verse is omitted.
 * Melody and lyrics from the 1931 Harms Inc. edition, plate S-417-5:
 * https://archive.org/details/as-time-goes-by-1931
 *
 * Original key E-flat major (three flats), 4/4. Chord symbols on that
 * sheet are not stored. The MusicXML in songs/as-time-goes-by.musicxml
 * is the note source. This file turns that score into Viotin notes.
 *
 * Bar 1 is the printed pickup (an eighth-note G, "You"). Printed bars
 * 1–31 are bars 2–32 here, so a printed number is this file's bar
 * number minus 1. Bar 33 is the printed first ending. Bar 34 is the
 * printed second ending and sums to 3.5 quarters, the complement of
 * the pickup. Nothing is padded.
 *
 * The sheet is marked Liltingly and has no metronome number. Lesson
 * tempo is quarter = 40. Slow practice is 28. The slider goes down to 25.
 *
 * Every note sits in first position on G3 D4 A4 E5. Lowest is Eb4,
 * highest is G5. Fingered with the shared first-position map.
 * Unmarked A notes are Ab, from the three-flat key signature. Ab4 is
 * finger 3.5 on the D string. The two printed B naturals stay B natural.
 *
 * The final "As time goes by" follows Stum's correction, which is
 * authoritative over the scan: As Eb5, time Eb5, goes F5, by Eb5.
 * The written rhythms stay. Both endings keep "by" as Eb5.
 * Only that last phrase changes. The earlier phrases after "apply"
 * and after "brings" stay as written, and the first ending still
 * returns to the pickup "You".
 */

const fs = require('fs');
const path = require('path');
const { parseMusicXml } = require('./musicxml');
const { preferredFingering } = require('./violinFingering');

const Q = 833;
const LEAD_IN = 1200;
const SCORE = path.join(__dirname, '../../../songs/as-time-goes-by.musicxml');

// Quarter lengths taken off the 1931 sheet. Anything else is a mistake.
const QUARTERS = { 1: 0.5, 34: 3.5 };

function fingerFor(pitch) {
    const placed = preferredFingering(pitch);
    if (!placed) throw new Error(`No Viotin fingering for ${pitch}`);
    return placed;
}

function loadScore() {
    return parseMusicXml(fs.readFileSync(SCORE, 'utf8'));
}

function buildAsTimeGoesBy() {
    const score = loadScore();
    if (score.beatsPerBar !== 4 || score.quartersPerBeat !== 1) {
        throw new Error('As Time Goes By is 4/4');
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
            tieToNext: Boolean(event.tieStart),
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
    const openingEnd = lastOf(4);
    const hard = firstOf(18);
    const hardEnd = lastOf(21);
    const last = notes[notes.length - 1];

    return {
        id: 'as-time-goes-by',
        instrument: 'viotin',
        title: 'As Time Goes By',
        shortTitle: 'As Time Goes By',
        composer: 'Herman Hupfeld',
        key: 'Eb major',
        defaultTempo: 40,
        description:
            'Refrain only, from the 1931 Harms sheet. E-flat major, 4/4, pickup through both endings. Melody and lyrics. The verse is omitted. No chord symbols. Public Domain since Jan 1, 2027. Herman Hupfeld, 1931.',
        publicDomain:
            'Public Domain since Jan 1, 2027 · Herman Hupfeld, 1931',
        timeSignature: '4/4',
        techniques: [
            'first position',
            'string crossing',
            'half finger',
            'ties',
            'slow ballad',
        ],
        chartSummary:
            'Eb major · 4/4 · quarter = 40 · Refrain · pickup and 32 bars · melody and lyrics',
        chartBlurb:
            'Refrain melody and lyrics from the 1931 sheet. No chord symbols.',
        sections: [
            {
                id: 'a',
                label: 'A',
                title: 'You must remember this (bars 1–9)',
                bars: [1, 9],
                startNote: opening.id,
                startTime: opening.startTime,
            },
            {
                id: 'a2',
                label: 'A',
                title: 'And when two lovers woo (bars 10–17)',
                bars: [10, 17],
                startNote: firstOf(10).id,
                startTime: firstOf(10).startTime,
            },
            {
                id: 'b',
                label: 'B',
                title: 'Moonlight and love songs (bars 18–25)',
                bars: [18, 25],
                startNote: firstOf(18).id,
                startTime: firstOf(18).startTime,
            },
            {
                id: 'a3',
                label: 'A',
                title: "It's still the same old story (bars 26–34)",
                bars: [26, 34],
                startNote: firstOf(26).id,
                startTime: firstOf(26).startTime,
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
                    title: '1. You must remember this',
                    hint: 'Pickup: G eighth. Then Ab, G, F, Eb, and F held on this. Ab is finger 3.5 on D.',
                    startNote: opening.id,
                    endNote: openingEnd.id,
                    tempo: 28,
                },
                {
                    id: 'bridge',
                    title: '2. Moonlight and love songs',
                    hint: 'Printed bars 17–20. Db, B natural, and D natural sit between the C notes.',
                    startNote: hard.id,
                    endNote: hardEnd.id,
                    tempo: 28,
                },
                {
                    id: 'phrases',
                    title: '3. Refrain, pickup through the second ending',
                    startNote: opening.id,
                    endNote: last.id,
                    tempo: 40,
                },
            ],
        },
        tutorial: {
            sectionTitle: 'Refrain melody',
            level: 'Eb major · 4/4 · quarter = 40',
            steps: [
                'Bar 1 is the pickup: G eighth, "You", finger 3 on D. Printed bar numbers are one less than the bar numbers on this lesson, through bar 32. Bars 33 and 34 are the two printed endings.',
                'The bridge, printed bars 17–20, is the hard passage: Moonlight ties a C eighth to a C quarter. On "never", the notes are C, Db, C, B natural, C. On "jealousy", the notes are C, D natural, C, B natural, C.',
                'The Eb major scale is its own loop, Eb4 up to Eb5 and back. The second ending ties an Eb5 half to a quarter, then repeats Eb5 as an eighth.',
            ],
            hankNotes: {
                title: "Hank's notes",
                label: 'Moonlight and love songs (bars 18–21)',
                startNote: hard.id,
                endNote: hardEnd.id,
                tempo: 40,
                practiceTempo: 28,
                why: 'Hardest passage on the refrain. Printed bars 17–20. Moonlight and Hearts full of passion each tie a C eighth into a C quarter, then land on songs or passion. The line "never out of date" steps C, Db, C, B natural, C: Db is finger 2.5 on A, and B natural is finger 1 on A. The line "jealousy and hate" steps C, D natural, C, B natural, C. The sixteenths are the fast notes. Practice this loop at 28 before the full refrain.',
            },
            publicDomain:
                'Public Domain since Jan 1, 2027 · Herman Hupfeld, 1931',
            attribution:
                'Words and music by Herman Hupfeld. Refrain melody and lyrics from the 1931 Harms Inc. edition, plate S-417-5.',
            sourceUrl: 'https://archive.org/details/as-time-goes-by-1931',
            sourcePageUrl: 'https://archive.org/details/as-time-goes-by-1931',
            license:
                'Public Domain since Jan 1, 2027 (Herman Hupfeld, 1931)',
            licenseUrl: 'https://archive.org/details/as-time-goes-by-1931',
            changes:
                'Refrain only. The verse is omitted. Melody and lyrics, E-flat major, 4/4, from the pickup through both endings. No chord symbols. Fingered with the shared first-position map. The sheet says Liltingly and prints no metronome mark. Quarter = 40 is the lesson tempo. Slow practice is 28. Bar 1 is the pickup. Bar 34 is the second ending and is 3.5 quarters, matching the pickup. Nothing is padded.',
        },
    };
}

module.exports = {
    fingerFor,
    loadScore,
    asTimeGoesBy: buildAsTimeGoesBy(),
};
