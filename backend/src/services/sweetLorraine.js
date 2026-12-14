/**
 * Sweet Lorraine — music by Cliff Burwell, lyrics by Mitchell Parish (1928).
 * Public domain in the United States.
 *
 * Melody and lyrics only, read off the lead sheet Stum supplied
 * (G major, 4/4, 32 bars). Chord names on that sheet are not stored.
 * The MusicXML in songs/sweet-lorraine.musicxml is the note source.
 * This file turns that score into Viotin notes. It does not keep a
 * second copy of the pitches.
 *
 * Notes to check against the sheet, because the image is small:
 *   Bar 1 — "found" / "joy" are two quarters, C5 then D5. A slur joins them.
 *   Bars 3–4 — lyric syllables are grouped onto the noteheads that were measured.
 *     "an-oth-er" is one note and "brand new" is one note.
 *   Bar 5 — "toy" is a half note on E4.
 *   Bar 7 — the held "-raine" is C5. The oval sits high in the staff and
 *     could be read a step either way.
 *   Bar 12 — the pink bar. Six eighths (G4 F#4 G4 A4 B4 F#4) and a quarter rest.
 *   Bar 14 and bar 30 — the eighths under the beam follow the measured heads.
 *   Bar 15 — "-raine" is a whole note on A4.
 *   Bar 18 and bar 20 — "sun" and "smile" are dotted halves.
 *   Bar 19 — three E5s in a row; the middle one may be F#5.
 *   Bar 22 — "one" is a half note, then a half rest.
 *   Bar 32 — three F#5 quarters. Confirm them; they sit at the end of the last system.
 *
 * No metronome mark on the sheet. 96 is a practice tempo for the quarter.
 * Viotin G3 D4 A4 E5, first position. Fingering matches the fretboard map.
 */

const fs = require('fs');
const path = require('path');
const { parseMusicXml } = require('./musicxml');

const Q = 833;
const LEAD_IN = 1200;
const SCORE = path.join(__dirname, '../../../songs/sweet-lorraine.musicxml');

const FINGER = {
    E4: ['2', 1],
    'F#4': ['2', 2.5],
    G4: ['2', 3],
    A4: ['1', 0],
    B4: ['1', 1],
    C5: ['1', 2],
    D5: ['1', 3],
    E5: ['0', 0],
    'F#5': ['0', 1],
};

function fingerFor(pitch) {
    const placed = FINGER[pitch];
    if (!placed) throw new Error(`No Viotin fingering for ${pitch}`);
    return { string: placed[0], finger: placed[1] };
}

function loadScore() {
    return parseMusicXml(fs.readFileSync(SCORE, 'utf8'));
}

function buildSweetLorraine() {
    const score = loadScore();
    if (score.beatsPerBar !== 4) {
        throw new Error(
            `Sweet Lorraine is 4/4, score says ${score.beatsPerBar}`,
        );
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
            string: isRest ? '1' : placed.string,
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
    const phraseEnd = lastOf(4);
    const sectionAEnd = lastOf(8);
    const bridge = firstOf(17);
    const bridgeEnd = lastOf(18);
    const last = notes[notes.length - 1];

    const section = (sectionId, label, title, bars, start) => ({
        id: sectionId,
        label,
        title,
        bars,
        startNote: start.id,
        startTime: start.startTime,
    });

    return {
        id: 'sweet-lorraine',
        instrument: 'viotin',
        title: 'Sweet Lorraine',
        shortTitle: 'Sweet Lorraine',
        composer: 'Cliff Burwell / Mitchell Parish',
        key: 'G major',
        defaultTempo: 96,
        description:
            'Public-domain melody and lyrics from the G-major lead sheet Stum supplied. 4/4, 32 bars. The sheet has no metronome mark. No chord symbols.',
        timeSignature: '4/4',
        techniques: [
            'first position',
            'string crossing',
            'eighth notes',
            'ties',
        ],
        chartSummary:
            'G major · 4/4 · quarter = 96 · 32 bars · melody and lyrics',
        chartBlurb: 'Melody and lyrics from the lead sheet. No chord symbols.',
        sections: [
            section('a', 'A', 'A (bars 1–8)', [1, 8], opening),
            section('a2', 'A2', 'A2 (bars 9–16)', [9, 16], firstOf(9)),
            section('b', 'B', 'B (bars 17–24)', [17, 24], bridge),
            section('a3', 'A3', 'A3 (bars 25–32)', [25, 32], firstOf(25)),
        ],
        notes,
        lesson: {
            slowTempo: 72,
            balladTempo: 96,
            fullTempoLabel: 'Moderate',
            steps: [
                {
                    id: 'hook',
                    title: "1. I've just found joy, slowly",
                    hint: 'Bars 1–4. B, B, C, D to start.',
                    startNote: opening.id,
                    endNote: phraseEnd.id,
                    tempo: 72,
                },
                {
                    id: 'phrase',
                    title: '2. A section (bars 1–8)',
                    hint: 'Through the choo-choo toy and the held Lorraine.',
                    startNote: opening.id,
                    endNote: sectionAEnd.id,
                    tempo: 84,
                },
                {
                    id: 'full',
                    title: '3. All 32 bars',
                    startNote: opening.id,
                    endNote: last.id,
                    tempo: 96,
                },
            ],
        },
        tutorial: {
            sectionTitle: 'Melody from the lead sheet',
            level: 'G major · 4/4 · quarter = 96',
            steps: [
                "Count the quarter. Bar 1 is I've (B, 1 on A), just (B), found (C, 2 on A), joy (D, 3 on A).",
                'Bar 5, choo-choo toy, is E on the D string: low 1, low 1, then a half note. The pink bar (bar 12) is eighth notes: G, F#, G, A, B, F#.',
                'The G major scale sits under the lesson as its own loop: G3 up to G4 and back, first position.',
            ],
            hankNotes: {
                title: "Hank's notes",
                label: "When it's raining (bars 17–18)",
                startNote: bridge.id,
                endNote: bridgeEnd.id,
                tempo: 80,
                practiceTempo: 66,
                why: "Hardest passage on the sheet. Bar 17 is eight eighths, when it's raining I don't miss the, climbing C D E F# and turning back to C. The F# is 1 on the open E, so the run crosses off the A string. Bar 18 holds sun. Stum also marked bar 5 (choo-choo toy, a tie onto a half note) and the pink bar 12 (when you see them you will, six eighths). Those are shorter. This loop is the long eighth-note run.",
            },
            attribution:
                'Music by Cliff Burwell, lyrics by Mitchell Parish. Melody and lyrics read from the G-major lead sheet Stum supplied.',
            sourceUrl: 'https://en.wikipedia.org/wiki/Sweet_Lorraine_(song)',
            sourcePageUrl:
                'https://en.wikipedia.org/wiki/Sweet_Lorraine_(song)',
            license: 'Public domain in the United States (published 1928)',
            licenseUrl: 'https://en.wikipedia.org/wiki/Sweet_Lorraine_(song)',
            changes:
                'Melody and lyrics only, from the supplied lead sheet, in G, 4/4, 32 bars. Chord symbols on the sheet are omitted. Fingered in first position. 96 is a practice tempo; the sheet has no metronome mark. Bars called out in the file header are the ones to check against the sheet.',
        },
    };
}

module.exports = {
    FINGER,
    fingerFor,
    loadScore,
    sweetLorraine: buildSweetLorraine(),
};
