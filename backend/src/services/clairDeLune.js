/**
 * Clair de lune — Claude Debussy, Suite bergamasque (1905).
 * Public domain. Paris: E. Fromont, plate E. 1404 F.
 *
 * The top note of the right hand, read from the first-edition scan
 * (Sibley Music Library, the scan IMSLP files as #83536).
 * Db major, 9/8. No metronome mark: "Andante très expressif".
 * The dotted quarter is the lesson beat.
 *
 * Bars 15–26 (Tempo rubato) are repeated chords, not this line.
 * Thirds are reduced to the upper note. Left-hand arpeggios are omitted.
 * Nothing is moved to another octave. Pitches are sounding pitch:
 * bars 37–41 and 49–50 are written high on the 1905 print, and bars
 * 51–54 and 69–71 are under an 8va on that print.
 *
 * Viotin G3 D4 A4 E5. First position through B5. C#6 / Db6 and above
 * are shifts on the E string; `reach` is semitones above open E.
 */

const Q = 833;
const LEAD_IN = 1200;
const EIGHTH = Q / 3;

const {
    preferredFingering,
    fingeringInPositionTwo,
    positionForSemi,
    semitonesAboveOpen,
} = require('./violinFingering');

// High-passage notes that Position 2 plays on finger lines 5–8.
const POSITION_TWO_BARS = {
    13: ['Bb5'],
    34: ['Bb5'],
    35: ['Cb6', 'Db6'],
    36: ['Cb6'],
    37: ['C#6', 'E6', 'G#6'],
    38: ['G#6', 'F#6'],
    39: ['F#6', 'A6', 'C#7'],
    40: ['C#6'],
    41: ['E6', 'D#6', 'C#6', 'B5', 'A5'],
    49: ['Eb6'],
    50: ['Eb6', 'Db6'],
    51: ['Ab6', 'F6'],
    52: ['F6', 'Eb6'],
    53: ['Eb6', 'Db6', 'F6'],
    54: ['Db6', 'C6'],
    55: ['C6', 'Eb6'],
    69: ['Cb6', 'Db6'],
    70: ['Cb6', 'Db6', 'Fb6'],
    71: ['Ab6'],
    72: ['Ab6'],
};

// Past the 4th finger. [string, finger, semitones above open E]
// Fingers 5–8 are the Position 2 lines. Past the 8th line the finger stays 1.
const SHIFTED = {
    Db6: ['0', 5, 9],
    'C#6': ['0', 5, 9],
    'D#6': ['0', 6.5, 11],
    C6: ['0', 4.5, 8],
    E6: ['0', 7, 12],
    Eb6: ['0', 6.5, 11],
    Fb6: ['0', 7, 12],
    F6: ['0', 7.5, 13],
    'F#6': ['0', 8, 14],
    'G#6': ['0', 1, 16],
    Ab6: ['0', 1, 16],
    A6: ['0', 1, 17],
    'C#7': ['0', 1, 21],
};

const LETTER = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

function midiOf(pitch) {
    const match = String(pitch).match(/^([A-G])([#b])?(\d)$/);
    if (!match) return null;
    let pc = LETTER[match[1]];
    if (match[2] === '#') pc += 1;
    if (match[2] === 'b') pc -= 1;
    return (Number(match[3]) + 1) * 12 + pc;
}

function fingerFor(pitch) {
    const shifted = SHIFTED[pitch];
    if (shifted)
        return { string: shifted[0], finger: shifted[1], reach: shifted[2] };
    const placed = preferredFingering(pitch);
    if (!placed) throw new Error(`No Viotin fingering for ${pitch}`);
    return placed;
}

// [pitch, eighths, tieToNext?]. Each bar is 9 eighths. Bar numbers are the 1905 print.
const BAR_NUMBERS = [
    1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 27, 28, 29, 30, 31, 32, 33,
    34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52,
    53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71,
    72,
];

const BARS = [
    [
        ['rest', 1],
        ['F5', 1],
        ['Ab5', 1, true],
        ['Ab5', 3],
        ['F5', 3, true],
    ],
    [
        ['F5', 1],
        ['Eb5', 1],
        ['F5', 1],
        ['Eb5', 6, true],
    ],
    [
        ['Eb5', 1],
        ['Db5', 1],
        ['Eb5', 1],
        ['Db5', 1.5],
        ['F5', 1.5, true],
        ['F5', 1.5],
        ['Db5', 1.5, true],
    ],
    [
        ['Db5', 1],
        ['C5', 1],
        ['Db5', 1],
        ['C5', 6, true],
    ],
    [
        ['C5', 1],
        ['Bb4', 1],
        ['C5', 1],
        ['Bb4', 1],
        ['Eb5', 1],
        ['Bb4', 1],
        ['Ab4', 1],
        ['Bb4', 1],
        ['Ab4', 1, true],
    ],
    [
        ['Ab4', 1],
        ['Gb4', 1],
        ['Ab4', 1],
        ['Gb4', 3],
        ['F4', 3, true],
    ],
    [
        ['F4', 1],
        ['F4', 1],
        ['Gb4', 1],
        ['F4', 1],
        ['Bb4', 1],
        ['F4', 1],
        ['Eb4', 1],
        ['F4', 1],
        ['Eb4', 1, true],
    ],
    [
        ['Eb4', 1],
        ['Db4', 1],
        ['Eb4', 1],
        ['Db4', 3],
        ['C4', 3],
    ],
    [
        ['rest', 1],
        ['Ab3', 2],
        ['Ab5', 3],
        ['F5', 3, true],
    ],
    [
        ['F5', 1],
        ['Eb5', 1],
        ['F5', 1],
        ['Eb5', 6, true],
    ],
    [
        ['Eb5', 1],
        ['Db5', 1],
        ['Eb5', 1],
        ['Ab5', 3],
        ['F5', 3, true],
    ],
    [
        ['F5', 1],
        ['Eb5', 1],
        ['F5', 1],
        ['Eb5', 3],
        ['Db5', 3, true],
    ],
    [
        ['Db5', 1],
        ['Db5', 1],
        ['Eb5', 1],
        ['Bb5', 1.5],
        ['Ab5', 1.5, true],
        ['Ab5', 1.5],
        ['F5', 1.5],
    ],
    [
        ['F5', 1],
        ['Eb5', 1],
        ['F5', 1],
        ['Eb5', 1.5],
        ['Db5', 1.5, true],
        ['Db5', 1.5],
        ['Bb4', 1.5],
    ],
    [
        ['Ab4', 6],
        ['Cb5', 2],
        ['Db5', 1],
    ],
    [
        ['Ab4', 6],
        ['Cb5', 2],
        ['Ab4', 1],
    ],
    [
        ['Db5', 2],
        ['Eb5', 1],
        ['F5', 3],
        ['Db5', 2],
        ['F5', 1],
    ],
    [
        ['G5', 1],
        ['F5', 1],
        ['Db5', 1],
        ['Db5', 3],
        ['rest', 3],
    ],
    [
        ['Bb4', 6],
        ['C5', 2],
        ['F5', 1],
    ],
    [
        ['Bb4', 6],
        ['C5', 2],
        ['F5', 1],
    ],
    [
        ['Gb5', 3, true],
        ['Gb5', 1.5],
        ['F5', 1.5],
        ['D5', 1.5],
        ['Eb5', 1.5],
    ],
    [
        ['Bb5', 6],
        ['Ab5', 3],
    ],
    [
        ['Ab5', 6],
        ['Cb6', 2],
        ['Db6', 1],
    ],
    [
        ['Ab5', 6],
        ['Cb6', 2],
        ['Ab5', 1],
    ],
    [
        ['C#6', 2],
        ['G#5', 1],
        ['E6', 2],
        ['C#6', 1],
        ['G#6', 2],
        ['E6', 1],
    ],
    [
        ['G#6', 3],
        ['F#6', 6],
    ],
    [
        ['F#6', 6],
        ['A6', 2],
        ['C#7', 1],
    ],
    [
        ['F#5', 6],
        ['A5', 2],
        ['C#6', 1],
    ],
    [
        ['E6', 1],
        ['D#6', 1],
        ['C#6', 1],
        ['B5', 1.5],
        ['A5', 1.5, true],
        ['A5', 1],
        ['G#5', 1],
        ['F#5', 1],
    ],
    [
        ['E5', 1],
        ['D#5', 1],
        ['C#5', 1],
        ['B4', 1],
        ['A4', 1],
        ['G#4', 1, true],
        ['G#4', 1],
        ['F#4', 1],
        ['E4', 1],
    ],
    [
        ['Eb4', 6],
        ['Gb4', 2],
        ['Bb4', 1],
    ],
    [
        ['Eb4', 6],
        ['Gb4', 2],
        ['Bb4', 1, true],
    ],
    [
        ['Bb4', 1],
        ['F5', 1],
        ['Eb5', 1],
        ['Bb4', 3],
        ['Ab4', 3],
    ],
    [
        ['Bb4', 1],
        ['F5', 1],
        ['Eb5', 1],
        ['Bb4', 3],
        ['Ab4', 3],
    ],
    [
        ['Eb5', 6],
        ['Gb5', 2],
        ['Bb5', 1],
    ],
    [
        ['Eb5', 6],
        ['Gb5', 2],
        ['Bb5', 1],
    ],
    [['Eb6', 9, true]],
    [
        ['Eb6', 3],
        ['Db6', 3],
        ['Eb6', 3],
    ],
    [
        ['rest', 3],
        ['Ab6', 3],
        ['F6', 3, true],
    ],
    [
        ['F6', 1],
        ['Eb6', 1],
        ['F6', 1],
        ['Eb6', 6, true],
    ],
    [
        ['Eb6', 1],
        ['Db6', 1],
        ['Eb6', 1],
        ['Db6', 1.5],
        ['F6', 1.5, true],
        ['F6', 1.5],
        ['Db6', 1.5],
    ],
    [
        ['Db6', 1],
        ['C6', 1],
        ['Db6', 1],
        ['C6', 6],
    ],
    [
        ['rest', 1],
        ['Bb5', 1],
        ['C6', 1],
        ['Bb5', 1],
        ['Eb6', 1],
        ['Bb5', 1],
        ['Ab5', 1],
        ['Bb5', 1],
        ['Ab5', 1, true],
    ],
    [
        ['Ab5', 1],
        ['Gb5', 1],
        ['Ab5', 1],
        ['Gb5', 3],
        ['F5', 3],
    ],
    [
        ['F5', 1],
        ['F5', 1],
        ['Gb5', 1],
        ['F5', 1],
        ['Bb5', 1],
        ['F5', 1],
        ['Eb5', 1],
        ['F5', 1],
        ['Eb5', 1, true],
    ],
    [
        ['Eb5', 1],
        ['Db5', 1],
        ['Eb5', 1],
        ['Db5', 3],
        ['C5', 3],
    ],
    [
        ['rest', 1],
        ['Ab3', 2],
        ['Ab5', 3],
        ['F5', 3, true],
    ],
    [
        ['F5', 1],
        ['Eb5', 1],
        ['F5', 1],
        ['Eb5', 6, true],
    ],
    [
        ['Eb5', 1],
        ['Db5', 1],
        ['Eb5', 1],
        ['Ab5', 3],
        ['F5', 3, true],
    ],
    [
        ['F5', 1],
        ['Eb5', 1],
        ['F5', 1],
        ['Eb5', 3],
        ['Db5', 3],
    ],
    [
        ['rest', 1],
        ['Db4', 1],
        ['Eb4', 1],
        ['Bb4', 3],
        ['F4', 3],
    ],
    [
        ['rest', 1],
        ['Gb4', 1],
        ['Ab4', 1],
        ['Db5', 3],
        ['Bb4', 3],
    ],
    [
        ['rest', 1],
        ['Bb4', 1],
        ['C5', 1],
        ['F5', 3],
        ['Ab4', 3],
    ],
    [['rest', 9]],
    [
        ['rest', 3],
        ['Cb5', 3],
        ['Db5', 3],
    ],
    [['rest', 9]],
    [
        ['rest', 3],
        ['Cb6', 3],
        ['Db6', 3],
    ],
    [
        ['Cb6', 3],
        ['Db6', 3],
        ['Fb6', 3],
    ],
    [['Ab6', 9]],
    [
        ['Ab6', 6],
        ['rest', 3],
    ],
];

function buildClairDeLune() {
    if (BARS.length !== BAR_NUMBERS.length) {
        throw new Error('Bar list and bar numbers differ');
    }
    const raw = [];
    BARS.forEach((events, index) => {
        const bar = BAR_NUMBERS[index];
        let sum = 0;
        events.forEach(([pitch, eighths, tie]) => {
            sum += eighths;
            raw.push({
                pitch,
                eighths,
                tie: Boolean(tie),
                bar,
            });
        });
        if (Math.abs(sum - 9) > 1e-6) {
            throw new Error(`Bar ${bar} sums to ${sum} eighths, not 9`);
        }
    });

    const merged = [];
    let index = 0;
    while (index < raw.length) {
        const first = raw[index];
        let eighths = first.eighths;
        let last = index;
        while (raw[last].tie) {
            const next = raw[last + 1];
            if (!next || next.pitch !== raw[last].pitch) {
                throw new Error(
                    `Tie in bar ${raw[last].bar} does not match the next note`,
                );
            }
            eighths += next.eighths;
            last += 1;
        }
        merged.push({
            pitch: first.pitch,
            eighths,
            bar: first.bar,
        });
        index = last + 1;
    }

    const notes = [];
    let eighthIndex = 0;
    let id = 1;
    merged.forEach((item) => {
        const isRest = item.pitch === 'rest';
        const placed = isRest ? null : fingerFor(item.pitch);
        const startTime = Math.round(LEAD_IN + eighthIndex * EIGHTH);
        eighthIndex += item.eighths;
        const endTime = Math.round(LEAD_IN + eighthIndex * EIGHTH);
        const semi = placed
            ? placed.reach || semitonesAboveOpen(placed.string, item.pitch)
            : null;
        const position = isRest ? 1 : positionForSemi(semi) || 1;
        const note = {
            id: id++,
            string: isRest ? '1' : placed.string,
            pitch: isRest ? 'rest' : item.pitch,
            finger: isRest ? 0 : placed.finger,
            startTime,
            duration: endTime - startTime,
            lyric: isRest ? '' : item.pitch.replace(/\d/, ''),
            bar: item.bar,
            role: isRest ? 'rest' : 'melody',
            position,
            positionMark: String(position),
            shift: false,
            beyond: Boolean(semi && semi > 14),
        };
        if (placed && placed.reach) note.reach = placed.reach;
        if (!isRest && POSITION_TWO_BARS[item.bar]?.includes(item.pitch)) {
            const higher = fingeringInPositionTwo(item.pitch);
            if (!higher) {
                throw new Error(`No Position 2 fingering for ${item.pitch}`);
            }
            note.higher = {
                string: higher.string,
                finger: higher.finger,
                position: 2,
                positionMark: '2',
                shift: false,
                beyond: Boolean(higher.beyond),
            };
            if (higher.reach) note.higher.reach = higher.reach;
        }
        notes.push(note);
    });

    let previousPosition = 1;
    let previousHigher = 1;
    notes.forEach((note) => {
        if (note.role === 'rest') return;
        note.shift = note.position !== previousPosition;
        previousPosition = note.position;
        const higherPosition = note.higher
            ? note.higher.position
            : note.position;
        if (note.higher) {
            note.higher.shift = higherPosition !== previousHigher;
        }
        previousHigher = higherPosition;
    });

    const firstOf = (bar) => notes.find((note) => note.bar === bar);
    const lastOf = (bar) => notes.filter((note) => note.bar === bar).at(-1);
    const opening = firstOf(1);
    const hookEnd = notes.filter((note) => note.bar === 1).at(-1);
    const themeEnd = lastOf(14);
    const mosso = firstOf(27);
    const climaxStart = firstOf(35);
    const climaxEnd = lastOf(41);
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
        id: 'clair-de-lune',
        instrument: 'viotin',
        title: 'Clair de Lune',
        shortTitle: 'Clair de Lune',
        composer: 'Claude Debussy',
        key: 'Db major',
        defaultTempo: 52,
        description:
            'Public-domain melody from the 1905 E. Fromont edition, Db major, 9/8. Opening theme (bars 1–14) and Un poco mosso through the final bar (bars 27–72). Top line only. The page has no metronome mark.',
        timeSignature: '9/8',
        techniques: [
            'first position',
            'higher positions',
            'shift',
            'string crossing',
            'half finger',
            'andante',
        ],
        chartSummary:
            'Db major · 9/8 · Andante très expressif · bars 1–14 and 27–72 · melody only',
        chartBlurb:
            'The top note of the right hand, from the 1905 Fromont print. No chords. Dotted quarter is the beat.',
        sections: [
            section(
                'opening',
                'Theme',
                'Opening theme (bars 1–14)',
                [1, 14],
                opening,
            ),
            section(
                'mosso',
                'Mosso',
                'Un poco mosso (bars 27–36)',
                [27, 36],
                mosso,
            ),
            section(
                'animant',
                'Animant',
                'En animant (bars 37–42)',
                [37, 42],
                firstOf(37),
            ),
            section(
                'calmato',
                'Calmato',
                'Calmato (bars 43–50)',
                [43, 50],
                firstOf(43),
            ),
            section(
                'tempo',
                'Tempo 1º',
                'a Tempo 1º (bars 51–65)',
                [51, 65],
                firstOf(51),
            ),
            section(
                'morendo',
                'Morendo',
                'Morendo jusqu’à la fin (bars 66–72)',
                [66, 72],
                firstOf(66),
            ),
        ],
        notes,
        lesson: {
            slowTempo: 40,
            balladTempo: 52,
            fullTempoLabel: 'Andante',
            steps: [
                {
                    id: 'hook',
                    title: '1. Opening, slowly',
                    hint: 'Eighth rest, then Ab, Ab, F. The dotted quarter is the beat.',
                    startNote: opening.id,
                    endNote: hookEnd.id,
                    tempo: 40,
                },
                {
                    id: 'phrase',
                    title: '2. Opening theme (bars 1–14)',
                    hint: 'The first page of the 1905 print, before Tempo rubato.',
                    startNote: opening.id,
                    endNote: themeEnd.id,
                    tempo: 46,
                },
                {
                    id: 'full',
                    title: '3. Through the final bar (bars 1–14 and 27–72)',
                    hint: 'The line continues past the forte, through Calmato, the return, and the morendo, and ends on bar 72.',
                    startNote: opening.id,
                    endNote: last.id,
                    tempo: 52,
                },
            ],
        },
        tutorial: {
            sectionTitle: 'Melody from the 1905 print',
            level: 'Db major · 9/8 · dotted quarter = 52',
            steps: [
                'Count the dotted quarter. Bar 1 is an eighth rest, then F (low 1 on E), Ab (high 2.5 on E), F. Ab and F are tied across the next note.',
                'Un poco mosso, bar 27: Ab for two beats, Cb, Db. Cb is 1 on A. Cb is the name Debussy writes; it sounds at the same pitch as B. Bars 35–36 write Cb6, the same pitch as 4th finger on E.',
                'Position 1 uses finger lines 1–4. Position 2 uses finger lines 5–8 for the high passage: E, F, G, and A on the G string. A shift is marked when the hand moves between Position 1 and Position 2. Notes past the 8th line, such as C#7 and Ab6, stay marked beyond 8th line.',
                'Bar 42 finishes the forte run down to E4. Calmato returns in flats. Bars 51–54 take the opening theme up an octave, then the line comes back down and fades. Bar 71 holds Ab6, and bar 72 repeats Ab6 before the final rest.',
            ],
            hankNotes: {
                title: "Hank's notes",
                label: 'Crescendo into the climax (bars 35–41)',
                startNote: climaxStart.id,
                endNote: climaxEnd.id,
                tempo: 44,
                practiceTempo: 32,
                why: 'Hardest passage on the page. Bar 35 is marked cresc., and Cb6 / Db6 already sit past the 4th finger. Bar 37 changes key to four sharps (En animant, più cresc.) and the line shifts up to C#7. Bar 41 is the forte, a run back down the E string. Shifts, range, the key change, and the crescendo into the only forte.',
            },
            attribution:
                'Claude Debussy, Clair de lune, from Suite bergamasque. Paris: E. Fromont, 1905. Plate E. 1404 F. Andante très expressif. The page has no metronome mark.',
            sourceUrl:
                'https://imslp.org/wiki/Suite_bergamasque,_CD_82_(Debussy,_Claude)',
            sourcePageUrl: 'http://hdl.handle.net/1802/12331',
            license: 'Public domain (published 1905)',
            licenseUrl:
                'https://imslp.org/wiki/Suite_bergamasque,_CD_82_(Debussy,_Claude)',
            changes:
                'Bars 1–14 and 27–72 as one violin line: the top note of the right hand, through the last bar of the 1905 print. Thirds are only the upper note. Left-hand arpeggios and the Tempo rubato chords (bars 15–26) are omitted. No octave transposition. Sounding pitch is kept where the 1905 print writes an 8va. 52 is a practice tempo for the dotted quarter.',
        },
    };
}

module.exports = {
    fingerFor,
    midiOf,
    clairDeLune: buildClairDeLune(),
};
