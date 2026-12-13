const fs = require('fs');
const path = require('path');
const { takeFiveSong } = require('./takeFive');
const { someoneToWatchOverMe } = require('./someoneToWatchOverMe');
const { parseMusicXml } = require('./musicxml');

const Q = 833;

const makeNote = (
    id,
    string,
    pitch,
    finger,
    beat,
    durationBeats = 1,
    lyric = '',
    isGraceNote = false,
) => ({
    id,
    string,
    pitch,
    finger,
    startTime: Math.round(1200 + beat * Q),
    duration: Math.round(durationBeats * Q),
    lyric,
    ...(isGraceNote ? { isGraceNote: true } : {}),
});

const GNOSSIENNE_NO_3_FINGERING = {
    A5: ['0', 3],
    D5: ['1', 3],
    'D#5': ['1', 3.5],
    Ab4: ['2', 3.5],
    'A#4': ['1', 0.5],
    E5: ['0', 0],
    F5: ['0', 0.5],
    'F#5': ['0', 1],
    C5: ['1', 2],
    'C#5': ['1', 2.5],
    B4: ['1', 1],
    A4: ['1', 0],
    'G#4': ['2', 3.5],
    G4: ['2', 3],
    'F#4': ['2', 2.5],
    E4: ['2', 1],
};

const GNOSSIENNE_NO_3_OPENING = [
    ['A5', 0.5],
    ['A5', 0.5],
    ['D#5', 0.5],
    ['D#5', 0.5],
    ['F#5', 0.5],
    ['F#5', 1.5],
    [null, 1],
    ['E5', 0.5],
    ['E5', 0.5],
    ['D#5', 0.5],
    ['D#5', 0.5],
    ['C5', 0.5],
    ['C5', 0.5],
    ['B4', 0.5],
    ['B4', 1.5],
    [null, 2],
];

const GNOSSIENNE_NO_3_D_PHRASE = [
    ['E4', 0.5],
    ['F#4', 0.5],
    ['G4', 0.5],
    ['A#4', 0.5],
    ['B4', 0.5],
    ['C#5', 0.5],
    ['E5', 0.5],
    ['C#5', 0.5],
    ['B4', 0.5],
    ['A#4', 0.5],
    ['G4', 0.5],
    ['F#4', 0.5],
    ['E4', 0.5],
    ['F#4', 0.5],
    ['G4', 0.5],
    ['A#4', 0.5],
    ['B4', 0.5],
    ['C#5', 0.5],
    ['E5', 0.5],
    ['C#5', 0.5],
    ['B4', 0.5],
    ['A#4', 0.5],
    ['G4', 0.5],
    ['F#4', 0.5],
    ['E4', 0.5],
    ['F#4', 0.5],
    ['G4', 0.5],
    ['A#4', 0.5],
    ['B4', 0.5],
    ['C#5', 0.5],
    ['E5', 0.5],
    ['C#5', 0.5],
    ['D5', 0.5],
    ['D5', 1.5],
    [null, 2],
];

const GNOSSIENNE_NO_3_PARTS = [
    {
        id: 'part-a-opening',
        title: 'Part A (measures 1-9)',
        events: [
            ...GNOSSIENNE_NO_3_OPENING,
            [null, 4],
            ...GNOSSIENNE_NO_3_OPENING,
            ['B4', 0.25, true],
            ['D5', 1],
            ['B4', 0.5],
            ['B4', 0.5],
            ['C5', 0.5],
            ['C5', 1.5],
            ['B4', 0.5],
            ['B4', 1.5],
            [null, 2],
        ],
    },
    {
        id: 'part-b',
        title: 'Part B (measures 10-15)',
        events: [
            ['B4', 0.25, true],
            ['D5', 5],
            ['B4', 0.5],
            ['B4', 0.5],
            ['D5', 0.5],
            ['D5', 0.5],
            ['B4', 0.5],
            ['B4', 0.5],
            ['G#4', 0.5],
            ['A4', 0.5],
            ['B4', 0.5],
            ['D5', 0.5],
            ['B4', 0.5],
            ['A4', 0.5],
            ['G#4', 0.5],
            ['A4', 0.5],
            ['B4', 0.5],
            ['D5', 0.5],
            ['B4', 0.5],
            ['A4', 0.5],
            ['G#4', 0.5],
            ['A4', 0.5],
            ['B4', 0.5],
            ['D5', 0.5],
            ['F5', 0.5],
            ['F5', 0.5],
            ['A4', 0.5],
            ['A4', 1.5],
            [null, 1],
            [null, 4],
        ],
    },
    {
        id: 'part-c',
        title: 'Part C (measures 16-23)',
        events: [
            ['E5', 0.5],
            ['E5', 0.5],
            ['A#4', 0.5],
            ['A#4', 0.5],
            ['C#5', 0.5],
            ['C#5', 1.5],
            [null, 1],
            ['B4', 0.5],
            ['B4', 0.5],
            ['A#4', 0.5],
            ['A#4', 0.5],
            ['G4', 0.5],
            ['G4', 0.5],
            ['F#4', 0.5],
            ['F#4', 1.5],
            [null, 2],
            [null, 4],
            ['E5', 0.5],
            ['E5', 0.5],
            ['A#4', 0.5],
            ['A#4', 0.5],
            ['C#5', 0.5],
            ['C#5', 1.5],
            [null, 1],
            ['B4', 0.5],
            ['B4', 0.5],
            ['A#4', 0.5],
            ['A#4', 0.5],
            ['G4', 0.5],
            ['G4', 0.5],
            ['F#4', 0.5],
            ['F#4', 1.5],
            [null, 2],
            ['F#4', 0.25, true],
            ['A4', 4],
        ],
    },
    {
        id: 'part-d',
        title: 'Part D (measures 24-34)',
        events: [
            ...GNOSSIENNE_NO_3_D_PHRASE,
            [null, 4],
            ...GNOSSIENNE_NO_3_D_PHRASE.slice(0, 32),
            ['D5', 0.5],
            ['D5', 1.5],
            [null, 2],
        ],
    },
    {
        id: 'part-e',
        title: 'Part E (measures 35-38)',
        events: [
            ['F#4', 0.25, true],
            ['A4', 6],
            [null, 2],
            ['C5', 0.25, true],
            ['Ab4', 6],
            [null, 2],
        ],
    },
    {
        id: 'part-f',
        title: 'Part F (measures 39-45)',
        events: [
            ['Ab4', 0.5],
            ['B4', 0.5],
            ['C5', 0.5],
            ['D#5', 0.5],
            ['D5', 0.5],
            ['C5', 0.5],
            ['B4', 0.5],
            ['Ab4', 0.5],
            ['C5', 0.5],
            ['C5', 1.5],
            [null, 2],
            ['B4', 0.25, true],
            ['D5', 6],
            [null, 2],
            ['Ab4', 0.5],
            ['B4', 0.5],
            ['C5', 0.5],
            ['D#5', 0.5],
            ['D5', 0.5],
            ['C5', 0.5],
            ['B4', 0.5],
            ['Ab4', 0.5],
            ['C5', 0.5],
            ['C5', 1.5],
            [null, 2],
            ['D5', 4],
        ],
    },
    {
        id: 'part-a-reprise',
        title: 'Part A reprise (measures 46-54)',
        events: [
            ...GNOSSIENNE_NO_3_OPENING.slice(0, 6),
            [null, 1],
            ['E5', 0.5],
            ['E5', 0.5],
            ['D#5', 0.5],
            ['D#5', 0.5],
            ['C5', 0.5],
            ['C5', 0.5],
            ['B4', 0.5],
            ['B4', 1.5],
            [null, 2],
            [null, 4],
            ...GNOSSIENNE_NO_3_OPENING.slice(0, 6),
            [null, 1],
            ['E5', 0.5],
            ['E5', 0.5],
            ['D#5', 0.5],
            ['D#5', 0.5],
            ['C5', 0.5],
            ['C5', 0.5],
            ['B4', 0.5],
            ['B4', 1.5],
            [null, 1],
            ['B4', 0.5],
            ['B4', 0.5],
            ['E5', 0.5],
            ['E5', 1.5],
            [null, 2],
            [null, 4],
        ],
    },
];

const buildTimedMelody = (parts) => {
    const notes = [];
    const sections = [];
    let id = 1;
    let beat = 0;

    for (const part of parts) {
        const section = {
            id: part.id,
            title: part.title,
            startNote: id,
            startTime: Math.round(1200 + beat * Q),
        };
        for (const [pitch, durationBeats, isGraceNote = false] of part.events) {
            if (pitch) {
                const fingering = GNOSSIENNE_NO_3_FINGERING[pitch];
                if (!fingering)
                    throw new Error(`Missing violin fingering for ${pitch}`);
                // Grace notes lead the beat without advancing the written rhythm.
                const noteBeat = isGraceNote ? beat - durationBeats : beat;
                const note = makeNote(
                    id++,
                    fingering[0],
                    pitch,
                    fingering[1],
                    noteBeat,
                    durationBeats,
                    '',
                    isGraceNote,
                );
                notes.push(note);
                if (isGraceNote) continue;
            }
            beat += durationBeats;
        }
        sections.push(section);
    }

    return { notes, sections };
};

const GNOSSIENNE_NO_3 = buildTimedMelody(GNOSSIENNE_NO_3_PARTS);

const buildMelody = (pattern, repeats = 1) => {
    const notes = [];
    let id = 1;
    let beat = 0;
    for (let repeat = 0; repeat < repeats; repeat += 1) {
        for (const item of pattern) {
            const [string, pitch, finger, durationBeats = 1, lyric = ''] = item;
            notes.push(
                makeNote(
                    id++,
                    string,
                    pitch,
                    finger,
                    beat,
                    durationBeats,
                    lyric,
                ),
            );
            beat += durationBeats;
        }
    }
    return notes;
};

const PASSACAGLIA_PITCH_MAP = {
    G: { G: 'G3', A: 'A3', Bb: 'Bb3', C: 'C4' },
    D: { D: 'D4', Eb: 'Eb4', E: 'E4', F: 'F4', G: 'G4', A: 'A4' },
    A: { A: 'A4', Bb: 'Bb4', B: 'B4', C: 'C5', D: 'D5', E: 'E5' },
    E: { E: 'E5', F: 'F5', G: 'G5', A: 'A5' },
};

const PASSACAGLIA_THEME = [
    ['G', 'G', 0],
    ['D', 'F', 1.5],
    ['D', 'Eb', 0.5],
    ['D', 'D', 0],
    ['G', 'C', 3],
    ['G', 'Bb', 1.5],
    ['G', 'A', 1],
    ['D', 'D', 0],
];

const PASSACAGLIA_VARIATION_I = [
    ['G', 'G', 0],
    ['G', 'A', 1],
    ['D', 'F', 1.5],
    ['D', 'G', 3],
    ['D', 'Eb', 0.5],
    ['D', 'F', 1.5],
    ['D', 'D', 0],
    ['D', 'E', 1],
    ['G', 'C', 3],
    ['D', 'D', 0],
    ['G', 'Bb', 1.5],
    ['G', 'C', 3],
    ['G', 'A', 1],
    ['G', 'Bb', 1.5],
    ['D', 'D', 0],
    ['D', 'E', 1],
];

const PASSACAGLIA_VARIATION_II = [
    ['A', 'A', 0, 0.5],
    ['A', 'B', 1, 0.5],
    ['A', 'C', 2, 0.5],
    ['A', 'D', 3, 0.5],
    ['A', 'E', 4, 1],
    ['E', 'E', 0, 0.5],
    ['E', 'F', 0.5, 0.5],
    ['E', 'G', 2, 0.5],
    ['E', 'A', 3, 0.5],
    ['E', 'G', 2, 0.5],
    ['E', 'F', 0.5, 0.5],
    ['E', 'E', 0, 1],
    ['A', 'E', 4, 0.5],
    ['A', 'D', 3, 0.5],
    ['A', 'C', 2, 0.5],
    ['A', 'B', 1, 0.5],
    ['A', 'A', 0, 1],
    ['D', 'A', 4, 0.5],
    ['D', 'G', 3, 0.5],
    ['D', 'F', 1.5, 0.5],
    ['D', 'E', 1, 0.5],
    ['D', 'D', 0, 1],
];

const PASSACAGLIA_VARIATION_III = [
    ['G', 'G', 0],
    ['D', 'D', 0],
    ['A', 'Bb', 0.5],
    ['D', 'D', 0],
    ['G', 'G', 0],
    ['D', 'D', 0],
    ['A', 'A', 0],
    ['D', 'D', 0],
    ['G', 'Bb', 1.5],
    ['D', 'D', 0],
    ['A', 'C', 2],
    ['D', 'D', 0],
    ['G', 'A', 1],
    ['D', 'D', 0],
    ['A', 'A', 0],
    ['E', 'E', 0],
];

const PASSACAGLIA_VARIATION_IV = [
    ['A', 'D', 3, 2],
    ['A', 'C', 2, 2],
    ['A', 'Bb', 0.5, 2],
    ['A', 'A', 0, 2],
    ['D', 'G', 3, 2],
    ['D', 'F', 1.5, 2],
    ['D', 'Eb', 0.5, 2],
    ['D', 'D', 0, 2],
];

const PASSACAGLIA_VARIATION_V_ASCENDING = [
    ['G', 'G', 0],
    ['G', 'A', 1],
    ['G', 'Bb', 1.5],
    ['G', 'C', 3],
    ['D', 'D', 0],
    ['D', 'E', 1],
    ['D', 'F', 1.5],
    ['D', 'G', 3],
    ['A', 'A', 0],
    ['A', 'Bb', 0.5],
    ['A', 'C', 2],
    ['A', 'D', 3],
    ['A', 'E', 4],
    ['E', 'E', 0],
    ['E', 'F', 0.5],
    ['E', 'G', 2],
];

const buildPassacaglia = () => {
    const notes = [];
    const sections = [];
    let id = 1;
    let beat = 0;

    const appendPhrase = (sectionId, title, events) => {
        sections.push({
            id: sectionId,
            title,
            startNote: id,
            startTime: Math.round(1200 + beat * Q),
        });
        for (const [
            sourceString,
            noteName,
            finger,
            durationBeats = 1,
        ] of events) {
            const pitch = PASSACAGLIA_PITCH_MAP[sourceString]?.[noteName];
            if (!pitch) {
                throw new Error(
                    `Missing Passacaglia pitch mapping for ${sourceString} ${noteName}`,
                );
            }
            const string = { G: '3', D: '2', A: '1', E: '0' }[sourceString];
            notes.push(
                makeNote(id++, string, pitch, finger, beat, durationBeats),
            );
            beat += durationBeats;
        }
    };

    appendPhrase('theme', 'Theme', PASSACAGLIA_THEME);
    appendPhrase('theme-repeat', 'Theme', PASSACAGLIA_THEME);
    appendPhrase(
        'variation-1',
        'Variation I',
        PASSACAGLIA_VARIATION_I.map((event) => [...event, 0.5]),
    );
    appendPhrase(
        'variation-1-repeat',
        'Variation I',
        PASSACAGLIA_VARIATION_I.map((event) => [...event, 0.5]),
    );
    appendPhrase('variation-2', 'Variation II', PASSACAGLIA_VARIATION_II);
    appendPhrase(
        'variation-3',
        'Variation III',
        [...PASSACAGLIA_VARIATION_III, ...PASSACAGLIA_VARIATION_III].map(
            (event) => [...event, 0.5],
        ),
    );
    appendPhrase('variation-4', 'Variation IV', PASSACAGLIA_VARIATION_IV);
    appendPhrase(
        'variation-5',
        'Variation V',
        [
            ...PASSACAGLIA_VARIATION_V_ASCENDING,
            ...PASSACAGLIA_VARIATION_V_ASCENDING.toReversed(),
        ].map((event) => [...event, 0.5]),
    );
    appendPhrase('theme-reprise', 'Theme reprise', PASSACAGLIA_THEME);
    appendPhrase('finale', 'Finale', [
        ['G', 'G', 0],
        ['D', 'D', 0],
        ['A', 'A', 0],
        ['G', 'G', 0, 2],
    ]);

    return { notes, sections };
};

const PASSACAGLIA = buildPassacaglia();

// Chorus in C, 3/4. Sounding pitches and rhythms taken from three ABC lead
// sheets that agree after transposition into C:
// - Wikifonia / Albert von Tilzer, Jack Norworth (K:C)
//   https://github.com/oriolcolomefont/The-Sound-of-AI-workshop/blob/138a0d35ab47782acc1da8abce4ad83057904961/wikifonia-dataset/original-abc/AlbertvonTilzerJackNorworthTakeMeOuttotheBallGame.abc
// - John Chambers, 2006 (K:F, transposed down a fourth)
//   https://github.com/syntithenai/abc2book/blob/962838a1ea292019bb8ab220d6da372333a51c77/abcresources/jc/abc_tune_jc_201342978.abc
// - folk-songs/take-me-out-to-the-ball-game.abc (K:C, an octave higher, transposed down)
//   https://github.com/SBurrell23/Sheets/blob/d2d881cb1987ed846d19c5688d8fa64d01c2f8b2/songs/folk-songs/take-me-out-to-the-ball-game.abc
// Where only the first bar's rhythm differs, the quarter-rest form is used
// (Chambers and Wikifonia): "Take" on beat 1, "me" the high C on beat 3.
const BALL_FINGER = {
    C4: ['3', 3],
    D4: ['2', 0],
    E4: ['2', 1],
    F4: ['2', 1.5],
    'F#4': ['2', 2.5],
    G4: ['2', 3],
    'G#4': ['2', 3.5],
    A4: ['1', 0],
    B4: ['1', 1],
    C5: ['1', 2],
    D5: ['1', 3],
};

const BALL_LYRIC_LINES = [
    'Take me out to the ball game',
    'Take me out with the crowd',
    'Buy me some peanuts and Cracker Jack',
    "I don't care if I never get back",
    'Let me root, root, root for the home team',
    "If they don't win it's a shame",
    "For it's one, two, three strikes, you're out",
    'At the old ball game',
];

// Melody and lyrics come from songs/take-me-out-to-the-ball-game.musicxml.
// [pitch, quarter-beats, lyric] per bar. A bar sums to 3.
// Sounding notes of the opening: C4 C5 A4 G4 E4 G4 D4.
const BALL_SCORE = parseMusicXml(
    fs.readFileSync(
        path.join(
            __dirname,
            '../../../songs/take-me-out-to-the-ball-game.musicxml',
        ),
        'utf8',
    ),
);
const BALL_BARS = [];
for (const event of BALL_SCORE.events) {
    if (!BALL_BARS[event.bar - 1]) BALL_BARS[event.bar - 1] = [];
    BALL_BARS[event.bar - 1].push([event.pitch, event.quarters, event.lyric]);
}
// "Let me" is the octave leap after "back". "team" is a dotted half.
// "If" is the downbeat, then the line rises.

const buildTakeMeOut = () => {
    const notes = [];
    const sections = [];
    let id = 1;
    let beat = 0;
    BALL_BARS.forEach((events, index) => {
        const bar = index + 1;
        if ((bar - 1) % 4 === 0) {
            const line = (bar - 1) / 4;
            sections.push({
                id: `chorus-line-${line + 1}`,
                title: BALL_LYRIC_LINES[line],
                startNote: id,
                startTime: Math.round(1200 + beat * Q),
                bars: [bar, bar + 3],
            });
        }
        let sum = 0;
        events.forEach(([pitch, beats, lyric]) => {
            sum += beats;
            const isRest = pitch === 'rest';
            const fingering = isRest ? ['1', 0] : BALL_FINGER[pitch];
            if (!fingering)
                throw new Error(`Missing ball-game fingering for ${pitch}`);
            notes.push({
                ...makeNote(
                    id++,
                    fingering[0],
                    isRest ? 'rest' : pitch,
                    fingering[1],
                    beat,
                    beats,
                    lyric,
                ),
                bar,
                role: isRest ? 'rest' : 'melody',
            });
            beat += beats;
        });
        if (Math.abs(sum - 3) > 1e-6)
            throw new Error(`Ball game bar ${bar} sums to ${sum}`);
    });
    return { notes, sections };
};

const TAKE_ME_OUT = buildTakeMeOut();
const TAKE_ME_OUT_NOTES = TAKE_ME_OUT.notes;
const TAKE_ME_OUT_SECTIONS = TAKE_ME_OUT.sections;

// Treble-clef melody transcribed from the user-provided My Girl score image.
// Rests preserve the printed spacing; bass-clef notes, chords, and lyrics are omitted.
const MY_GIRL_PITCH_MAP = {
    C4: ['3', 3],
    D4: ['2', 0],
    E4: ['2', 1],
    F4: ['2', 2],
    G4: ['2', 3],
    A4: ['1', 0],
    B4: ['1', 1],
    C5: ['1', 2],
    D5: ['1', 3],
    E5: ['0', 0],
    F5: ['0', 0.5],
    G5: ['0', 2],
    A5: ['0', 3],
};

const MY_GIRL_SYSTEMS = [
    [
        // Pickup, then the opening refrain as printed on the supplied score.
        ['B4', 0.5, "I've"],
        ['A4', 0.5, 'got'],
        ['B4', 1, 'sun-', 'so'],
        ['G4', 3, 'shine', 'much hon-'],
        [null, 1],
        ['G4', 0.5, 'on', 'ey, the'],
        ['A4', 0.5, 'a', 'bees'],
        ['G4', 1, 'cloud-', 'en-'],
        ['E4', 1, 'y', 'vy'],
        ['D4', 4, 'day.', 'me.'],
    ],
    [
        ['G4', 0.5, 'When', "I've"],
        ['A4', 0.5, "it's", 'got'],
        ['B4', 1, 'cold', 'a'],
        ['G4', 1, 'out-', 'sweet-'],
        ['G4', 2, 'side,', 'er'],
        [null, 1],
        ['A4', 1, 'I', 'than'],
        ['G4', 1, 'got', 'the'],
        ['E4', 1, 'the', 'birds __'],
        ['G4', 1, 'month', 'in'],
        ['E4', 1, 'of', 'the'],
    ],
    [
        // Pitches follow the printed notehead positions on the staff.
        ['D4', 4, 'May.', 'tree.'],
        [null, 2],
        ['B4', 2, 'Well,'],
        [null, 1],
        ['D4', 1, 'I'],
        ['E4', 1, 'guess'],
        ['G4', 2, 'you'],
        ['A4', 2, 'say,'],
    ],
    [
        ['D4', 1, 'what'],
        ['D4', 1, 'can'],
        ['E4', 1, 'make'],
        ['E4', 1, 'me'],
        ['G4', 1, 'feel'],
        ['G4', 1, 'this'],
        ['A4', 2, 'way?'],
        [null, 1],
        ['C5', 1, 'My'],
        ['A4', 1, 'girl,'],
        ['F4', 0.5, '(my'],
        ['G4', 0.5, 'girl,'],
        ['A4', 0.5],
        ['G4', 0.5],
        ['B4', 1],
        ['A4', 1],
    ],
    [
        ['C5', 0.5, 'my'],
        ['B4', 0.5, 'girl,'],
        [null, 1],
        ['D4', 0.5, 'talk-'],
        ['E4', 0.5, 'ing'],
        ['G4', 1, "'bout"],
        ['G4', 1, 'my'],
        ['A4', 1, '__'],
        ['G4', 1, 'girl,'],
        ['E4', 0.5, '__'],
        ['G4', 0.5, '(My'],
        ['B4', 1, 'girl.)'],
        ['A4', 1],
        [null, 1],
        ['B4', 0.5, "I've"],
        ['A4', 0.5, 'got'],
        ['A4', 2],
    ],
];

const buildMyGirl = () => {
    const notes = [];
    const sections = [];
    let beat = 0;
    let id = 1;

    const addPhrase = (items, title, verse = 1) => {
        sections.push({
            id: `my-girl-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
            title,
            startNote: id,
        });
        items.forEach(([pitch, durationBeats, lyric = '', lyric2 = '']) => {
            if (pitch) {
                const [string, finger] = MY_GIRL_PITCH_MAP[pitch];
                const activeLyric = verse === 2 ? lyric2 : lyric;
                notes.push({
                    ...makeNote(
                        id++,
                        string,
                        pitch,
                        finger,
                        beat,
                        durationBeats,
                        activeLyric,
                    ),
                });
            }
            beat += durationBeats;
        });
    };

    const [
        openingAndVerse,
        verseTwoLine,
        verseEndAndChorus,
        chorusLineTwo,
        chorusLineThree,
    ] = MY_GIRL_SYSTEMS;
    const verseEnding = verseEndAndChorus.slice(0, 1);
    const chorusStart = verseEndAndChorus.slice(1);

    // The first two notes are a pickup for verse one; verse two starts at “so much honey.”
    addPhrase(openingAndVerse.slice(0, 2), 'Verse 1 pickup');
    addPhrase(openingAndVerse.slice(2), 'Verse 1 line 1');
    addPhrase(verseTwoLine, 'Verse 1 line 2');
    addPhrase(verseEnding, 'Verse 1 ending');

    // The printed alternate lyrics run through “tree,” so include the matching ending.
    addPhrase(openingAndVerse.slice(2), 'Verse 2 line 1', 2);
    addPhrase(verseTwoLine, 'Verse 2 line 2', 2);
    addPhrase(verseEnding, 'Verse 2 ending', 2);

    addPhrase(chorusStart, 'Chorus opening');
    addPhrase(chorusLineTwo, 'Chorus line 2');
    addPhrase(chorusLineThree, 'Chorus line 3');

    return { notes, sections };
};

const MY_GIRL = buildMyGirl();

// Personal gig-practice chart for Miles Davis' "Four".
// The copyrighted melody is intentionally not transcribed. Staff notes are
// chord-root guide tones so the lesson view can render; the head is TODO.
const FOUR_GUIDE_LABEL = 'guide tones, not the melody';

const FOUR_GUIDE_FINGERING = {
    Db4: ['3', 4],
    D4: ['2', 0],
    E4: ['2', 1],
    Gb4: ['2', 2],
    Ab4: ['2', 4],
    A4: ['1', 0],
    Bb4: ['1', 1],
    B4: ['1', 1],
};

// One chord per bar unless two are listed. Each pair is [symbol, root pitch].
const FOUR_CHANGES = {
    A: [
        [['Gbmaj7', 'Gb4']],
        [['Gbmaj7', 'Gb4']],
        [['Gbm7', 'Gb4']],
        [['B7', 'B4']],
        [['Abm7', 'Ab4']],
        [['Abm7', 'Ab4']],
        [['Bm7', 'B4']],
        [['E7', 'E4']],
    ],
    B: [
        [['Gbmaj7/Bb', 'Gb4']],
        [
            ['Am7', 'A4'],
            ['D7', 'D4'],
        ],
        [['Abm7', 'Ab4']],
        [['Db7', 'Db4']],
        [['Gbmaj7/Bb', 'Gb4']],
        [
            ['Am7', 'A4'],
            ['D7', 'D4'],
        ],
        [['Abm7', 'Ab4']],
        [['Db7', 'Db4']],
    ],
    C: [
        [['Gbmaj7/Bb', 'Gb4']],
        [
            ['Am7', 'A4'],
            ['D7', 'D4'],
        ],
        [['Abm7', 'Ab4']],
        [['Db7', 'Db4']],
        [
            ['Bbm7', 'Bb4'],
            ['Am7', 'A4'],
        ],
        [
            ['Abm7', 'Ab4'],
            ['Db7', 'Db4'],
        ],
        [['Gbmaj7', 'Gb4']],
        [['Gbmaj7', 'Gb4']],
    ],
};

const buildFour = () => {
    const notes = [];
    const sections = [];
    let id = 1;
    let beat = 0;

    const pushNote = (fields, durationBeats) => {
        const note = {
            ...makeNote(
                id,
                fields.string,
                fields.pitch,
                fields.finger,
                beat,
                durationBeats,
                fields.lyric,
            ),
            ...fields,
        };
        notes.push(note);
        beat += durationBeats;
        id += 1;
        return note;
    };

    sections.push({
        id: 'pickup',
        title: 'Pickup — TODO melody (starts on Db)',
        startNote: id,
        label: 'Pickup',
        bars: [0, 0],
    });
    // Owner-specified anacrusis pitch only. The head rhythm is not filled in.
    pushNote(
        {
            string: '3',
            pitch: 'Db4',
            finger: 4,
            lyric: 'TODO melody',
            lyric2: 'pickup Db — melody TODO',
            bar: 0,
            chord: null,
            form: 'Pickup',
            role: 'melody-todo',
            melody: 'TODO',
        },
        1,
    );

    const formOrder = [
        { form: 'A', id: 'a', label: 'A' },
        { form: 'B', id: 'b', label: 'B' },
        { form: 'A', id: 'a-reprise', label: 'A' },
        { form: 'C', id: 'c', label: 'C' },
    ];
    let bar = 1;
    for (const part of formOrder) {
        const startBar = bar;
        sections.push({
            id: part.id,
            title: `${part.label} (bars ${startBar}-${startBar + 7}) — ${FOUR_GUIDE_LABEL}`,
            startNote: id,
            label: part.label,
            bars: [startBar, startBar + 7],
        });
        for (const changes of FOUR_CHANGES[part.form]) {
            const beatsEach = 4 / changes.length;
            for (const [chord, pitch] of changes) {
                const [string, finger] = FOUR_GUIDE_FINGERING[pitch];
                pushNote(
                    {
                        string,
                        pitch,
                        finger,
                        lyric: chord,
                        lyric2: FOUR_GUIDE_LABEL,
                        bar,
                        chord,
                        form: part.label,
                        role: 'guide-tone',
                        melody: 'TODO',
                    },
                    beatsEach,
                );
            }
            bar += 1;
        }
    }

    return { notes, sections };
};

const FOUR = buildFour();

const SONGS = [
    someoneToWatchOverMe,
    {
        id: 'passacaglia',
        instrument: 'viotin',
        title: 'Passacaglia (Handel) — Full Song',
        shortTitle: 'Passacaglia',
        composer: 'G. F. Handel',
        key: 'G minor',
        defaultTempo: 72,
        description:
            'First-position tutorial with theme, variations, and reprise.',
        timeSignature: '3/4',
        techniques: [
            'first position',
            'string crossing',
            'arpeggios',
            'scale runs',
        ],
        sections: PASSACAGLIA.sections,
        notes: PASSACAGLIA.notes,
    },
    {
        id: 'gnossienne-no-3-opening',
        instrument: 'viotin',
        title: 'Gnossienne No. 3 — Full Piece',
        shortTitle: 'Gnossienne No. 3',
        composer: 'Erik Satie',
        key: 'A minor',
        defaultTempo: 72,
        description:
            'Complete 54-measure melody-only violin arrangement with six short grace-note pickups; piano accompaniment is omitted.',
        timeSignature: '4/4',
        techniques: [
            'legato bowing',
            'repeated notes',
            'high third finger',
            'long bow control',
        ],
        sections: GNOSSIENNE_NO_3.sections,
        notes: GNOSSIENNE_NO_3.notes,
        tutorial: {
            sectionTitle: 'Full piece: Parts A-F and reprise',
            level: 'Beginner-friendly melody arrangement',
            steps: [
                'Keep the bow soft and connected; play the six short grace-note pickups just before their main notes, and keep every written rest silent.',
                'The opening melody uses A5 and F#5 on the E string, D#5, C5, and B4 on the A string, then moves through the lower strings as the piece develops.',
                'Practice each labeled part on its own before connecting the full A-B-C-D-E-F-A form. The piano accompaniment and grace-note ornaments are omitted from this melody-only arrangement.',
            ],
            attribution:
                'Erik Satie, Gnossienne No. 3; melody transcribed from the score typeset by Frédéric Duperray for the Mutopia Project from the 1913 Rouart, Lerolle & Cie. edition.',
            sourceUrl:
                'https://www.mutopiaproject.org/ftp/SatieE/Gnossienne/no_3/no_3.ly',
            sourcePageUrl:
                'https://www.mutopiaproject.org/cgibin/make-table.cgi?searchingfor=gnossienne+3&Instrument=&Style=&collection=',
            license: 'CC BY-SA 4.0',
            licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
            changes:
                'Complete melody adapted for solo violin, including six short grace-note pickups; piano accompaniment is omitted. Fingering and lesson guidance are added. This adaptation is shared under CC BY-SA 4.0.',
        },
    },
    {
        id: 'happy-birthday',
        instrument: 'viotin',
        title: 'Happy Birthday to You',
        shortTitle: 'Happy Birthday',
        composer: 'Traditional',
        key: 'C major',
        defaultTempo: 100,
        description:
            'The public-domain melody in a beginner-friendly first-position arrangement.',
        timeSignature: '3/4',
        techniques: ['first position', 'string crossing', 'steady rhythm'],
        sections: [{ id: 'melody', title: 'Melody', startNote: 1 }],
        notes: buildMelody([
            ['2', 'G4', 3, 1, 'Happy'],
            ['2', 'G4', 3, 1, 'birth-'],
            ['1', 'A4', 0, 1, 'day'],
            ['2', 'G4', 3, 1, 'to'],
            ['1', 'C5', 2, 1, 'you'],
            ['1', 'B4', 1, 2],
            ['2', 'G4', 3, 1, 'Happy'],
            ['2', 'G4', 3, 1, 'birth-'],
            ['1', 'A4', 0, 1, 'day'],
            ['2', 'G4', 3, 1, 'to'],
            ['1', 'D5', 3, 1, 'you'],
            ['1', 'C5', 2, 2],
            ['2', 'G4', 3, 1, 'Happy'],
            ['2', 'G4', 3, 1, 'birth-'],
            ['2', 'G4', 3, 1, 'day'],
            ['2', 'E4', 1, 1, 'dear'],
            ['3', 'C4', 3, 1, 'name'],
            ['3', 'B3', 2, 1],
            ['3', 'A3', 1, 2],
            ['2', 'F4', 2, 1, 'Happy'],
            ['2', 'F4', 2, 1, 'birth-'],
            ['2', 'E4', 1, 1, 'day'],
            ['3', 'C4', 3, 1, 'to'],
            ['2', 'D4', 0, 1, 'you'],
            ['3', 'C4', 3, 2],
        ]),
    },
    {
        id: 'star-spangled-banner',
        instrument: 'viotin',
        title: 'The Star-Spangled Banner',
        shortTitle: 'National Anthem',
        composer: 'Francis Scott Key / John Stafford Smith',
        key: 'C major',
        defaultTempo: 96,
        description:
            'Opening verse melody of the U.S. national anthem in a beginner-friendly first-position arrangement.',
        timeSignature: '3/4',
        techniques: ['first position', 'string crossing', 'steady rhythm'],
        sections: [{ id: 'verse', title: 'Opening verse', startNote: 1 }],
        notes: buildMelody([
            ['2', 'G4', 3, 1],
            ['1', 'C5', 2, 1],
            ['0', 'E5', 0, 1],
            ['1', 'C5', 2, 1],
            ['0', 'E5', 0, 1],
            ['0', 'F5', 0.5, 1],
            ['0', 'G5', 2, 2],
            ['0', 'A5', 3, 1],
            ['0', 'G5', 2, 1],
            ['0', 'F5', 0.5, 1],
            ['0', 'E5', 0, 1],
            ['1', 'D5', 3, 1],
            ['0', 'E5', 0, 1],
            ['0', 'F5', 0.5, 2],
            ['0', 'G5', 2, 1],
            ['0', 'G5', 2, 1],
            ['0', 'G5', 2, 1],
            ['0', 'A5', 3, 1],
            ['1', 'Bb4', 0.5, 1],
            ['1', 'C5', 2, 2],
            ['1', 'C5', 2, 1],
            ['1', 'C5', 2, 1],
            ['1', 'Bb4', 0.5, 1],
            ['1', 'A4', 0, 1],
            ['2', 'G4', 3, 1],
            ['2', 'F4', 2, 1],
            ['2', 'E4', 1, 1],
            ['2', 'D4', 0, 2],
            ['0', 'E5', 0, 1],
            ['0', 'F5', 0.5, 1],
            ['0', 'G5', 2, 1],
            ['0', 'G5', 2, 1],
            ['0', 'A5', 3, 1],
            ['1', 'Bb4', 0.5, 1],
            ['1', 'C5', 2, 2],
            ['1', 'C5', 2, 1],
            ['1', 'C5', 2, 1],
            ['1', 'B4', 1, 1],
            ['0', 'G5', 2, 1],
            ['0', 'A5', 3, 1],
            ['1', 'Bb4', 0.5, 1],
            ['1', 'C5', 2, 2],
            ['1', 'C5', 2, 1],
            ['1', 'Bb4', 0.5, 1],
            ['1', 'A4', 0, 1],
            ['2', 'G4', 3, 1],
            ['2', 'F4', 2, 1],
            ['2', 'E4', 1, 1],
            ['2', 'D4', 0, 2],
            ['0', 'E5', 0, 1],
            ['0', 'F5', 0.5, 1],
            ['0', 'G5', 2, 1],
            ['0', 'G5', 2, 1],
            ['0', 'A5', 3, 1],
            ['1', 'Bb4', 0.5, 1],
            ['1', 'C5', 2, 2],
        ]),
    },
    {
        id: 'take-me-out',
        instrument: 'viotin',
        title: 'Take Me Out to the Ball Game',
        shortTitle: 'Baseball Song',
        composer: 'Jack Norworth / Albert Von Tilzer',
        key: 'C major',
        defaultTempo: 132,
        description:
            'Public-domain chorus in C, 3/4. The octave leap on "me" is C5. Peanuts is the A–G#–A neighbor. F# is the G–F#–G neighbor in "out at the".',
        timeSignature: '3/4',
        techniques: [
            'first position',
            'string crossing',
            'half finger',
            'waltz',
        ],
        chartSummary: 'C major · 3/4 · waltz · chorus',
        chartBlurb:
            'Chorus melody from the Wikifonia, John Chambers, and Sheets ABC lead sheets, in C. "me" is the high C. F# is in "out at the".',
        sections: TAKE_ME_OUT_SECTIONS,
        notes: TAKE_ME_OUT_NOTES,
    },
    {
        id: 'my-girl',
        instrument: 'viotin',
        title: 'My Girl',
        shortTitle: 'My Girl',
        composer: 'William “Smokey” Robinson / Ronald White',
        key: 'G major',
        defaultTempo: 96,
        description:
            'Two verses followed by the chorus, transcribed from the supplied score.',
        timeSignature: '4/4',
        techniques: ['melody', 'first position'],
        sections: MY_GIRL.sections,
        notes: MY_GIRL.notes,
    },
    {
        id: 'four',
        instrument: 'viotin',
        title: 'Four (Miles Davis)',
        shortTitle: 'Four',
        composer: 'Miles Davis',
        key: 'Gb major',
        defaultTempo: 176,
        description:
            'DRAFT — personal gig practice, not a published lesson. Concert-pitch violin, Gb major, medium/up swing, 32-bar ABAC (A = bars 1-8, B = 9-16, A = 17-24, C = 25-32). Melody is TODO: enter the head yourself. Notes on the staff are root guide tones, not the melody. Pickup starts on Db.',
        timeSignature: '4/4',
        techniques: [
            'swing',
            'guide tones',
            'concert pitch',
            'first position',
            'draft',
        ],
        sections: FOUR.sections,
        notes: FOUR.notes,
    },
    takeFiveSong,
    {
        id: 'robotiar-blues-lick',
        instrument: 'guitar',
        title: 'Robotiar Blues Lick',
        shortTitle: 'Blues Lick',
        composer: 'Wiz Hank',
        key: 'E minor pentatonic',
        defaultTempo: 100,
        description:
            'A four-note electric-guitar exercise for LED fret guidance.',
        timeSignature: '4/4',
        techniques: ['alternate picking', 'fret accuracy', 'timing'],
        sections: [{ id: 'lick', title: 'Low E lick', startNote: 1 }],
        notes: [
            {
                id: 1,
                string: 6,
                fret: 0,
                pitch: 'E2',
                finger: 0,
                startTime: 1200,
                duration: 500,
            },
            {
                id: 2,
                string: 6,
                fret: 3,
                pitch: 'G2',
                finger: 3,
                startTime: 1700,
                duration: 250,
            },
            {
                id: 3,
                string: 6,
                fret: 5,
                pitch: 'A2',
                finger: 4,
                startTime: 1950,
                duration: 250,
            },
            {
                id: 4,
                string: 5,
                fret: 0,
                pitch: 'A2',
                finger: 0,
                startTime: 2200,
                duration: 1000,
            },
        ],
        audio: {
            playStyle: 'clean',
            backingTrack: 'blues_shuffle',
            noteDurationsMs: [500, 250, 250, 1000],
        },
    },
    {
        id: 'river-of-dreams',
        instrument: 'guitar',
        title: 'River of Dreams — Practice Arrangement',
        shortTitle: 'River of Dreams',
        composer: 'Wiz Hank arrangement',
        key: 'E minor',
        defaultTempo: 92,
        description:
            'An original electric-guitar practice arrangement with a steady repeating groove.',
        timeSignature: '4/4',
        techniques: [
            'steady eighth notes',
            'fret accuracy',
            'muted strumming',
            'groove timing',
        ],
        sections: [
            { id: 'intro-groove', title: 'Intro groove', startNote: 1 },
            { id: 'verse-pattern', title: 'Verse pattern', startNote: 9 },
            { id: 'chorus-lift', title: 'Chorus lift', startNote: 17 },
        ],
        notes: [
            {
                id: 1,
                string: 6,
                fret: 0,
                pitch: 'E2',
                finger: 0,
                startTime: 1200,
                duration: 400,
            },
            {
                id: 2,
                string: 5,
                fret: 2,
                pitch: 'B2',
                finger: 2,
                startTime: 1600,
                duration: 400,
            },
            {
                id: 3,
                string: 4,
                fret: 2,
                pitch: 'E3',
                finger: 1,
                startTime: 2000,
                duration: 400,
            },
            {
                id: 4,
                string: 5,
                fret: 2,
                pitch: 'B2',
                finger: 2,
                startTime: 2400,
                duration: 400,
            },
        ],
        audio: {
            playStyle: 'clean',
            backingTrack: 'ambient_pop',
            noteDurationsMs: [400, 400, 400, 400],
        },
    },
];

function listSongs(instrument) {
    return SONGS.filter(
        (song) => !instrument || song.instrument === instrument,
    ).map(({ notes, ...song }) => ({ ...song, noteCount: notes.length }));
}
function getSong(id) {
    return SONGS.find((song) => song.id === id);
}
function findSong(query, instrument) {
    const normalize = (value) =>
        value
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, ' ')
            .trim();
    const normalized = normalize(query);
    return SONGS.find((song) => {
        if (instrument && song.instrument !== instrument) return false;
        const names = [song.id, song.title, song.shortTitle].map(normalize);
        return names.some(
            (name) => name.includes(normalized) || normalized.includes(name),
        );
    });
}

module.exports = { listSongs, getSong, findSong };
