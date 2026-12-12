/**
 * Someone to Watch Over Me — George Gershwin / Ira Gershwin (1926).
 * Public domain in the United States as of 1 January 2022.
 *
 * Refrain only (the chorus), concert pitch, Eb major. The 1926 print is cut
 * time; this lesson counts a slow 4/4 ballad (quarter = 66). Fingerings stay
 * in first position on G3 D4 A4 E5. Flats use the half-finger numbers the
 * rest of the studio uses (Eb = low 1, Ab and Eb5 = high 3, F = low 2).
 */

const Q = 833;
const LEAD_IN = 1200;

const FINGER = {
    Bb3: ['3', 1.5],
    D4: ['2', 0],
    Eb4: ['2', 0.5],
    E4: ['2', 1],
    F4: ['2', 1.5],
    G4: ['2', 3],
    Ab4: ['2', 3.5],
    A4: ['1', 0],
    Bb4: ['1', 0.5],
    B4: ['1', 1],
    C5: ['1', 2],
    D5: ['1', 3],
    Eb5: ['1', 3.5],
    F5: ['0', 0.5],
};

// Bars 1–7 of the A strain. The ninth note (Eb5) completes the rising hook.
const A_BODY = [
    ['Eb4', 1, "There's", 'Eb'],
    ['F4', 1, 'a'],
    ['G4', 1, 'some-', 'Eb7'],
    ['Bb4', 1, 'bo-'],
    ['C5', 1, 'dy', 'Ab'],
    ['Eb5', 1, "I'm"],
    ['F5', 1, 'long-', 'Abdim'],
    ['F5', 1, 'ing'],
    ['Eb5', 1, 'to', 'Eb'],
    ['D5', 1, 'see,'],
    ['Eb5', 1, 'I', 'Ebdim'],
    ['Bb4', 1, 'hope'],
    ['Ab4', 1, 'that', 'Bb7'],
    ['G4', 1, 'he'],
    ['F4', 1, 'turns', 'Bbdim'],
    ['Eb4', 1, 'out'],
    ['D4', 1, 'to', 'Fm7'],
    ['Eb4', 1, 'be.'],
    ['F4', 1, 'Some-'],
    ['G4', 1, 'one'],
    ['Ab4', 1, "who'll", 'Fm7'],
    ['G4', 1, 'watch'],
    ['F4', 1, 'o-', 'Bb7'],
    ['Eb4', 1, 'ver'],
    ['Eb4', 1, 'me', 'Eb'],
    ['Bb4', 1, ''],
    ['Bb3', 2, ''],
];

// First A keeps the ii–V that leads back to the top.
const A_TURNAROUND = [
    ['Bb3', 2, '', 'Fm7'],
    ['F4', 1, '', 'Bb7'],
    ['G4', 1, ''],
];

// Later A's land on the tonic instead of turning around.
const A_RESOLVE = [
    ['Bb3', 1, '', 'Eb'],
    ['D4', 1, ''],
    ['Eb4', 2, ''],
];

const A2_LYRICS = [
    "I'm",
    'a',
    'lit-',
    'tle',
    'lamb',
    "who's",
    'lost',
    'in',
    'the',
    'wood,',
    'I',
    'know',
    'I',
    'could',
    'al-',
    'ways',
    'be',
    'good.',
    'To',
    'one',
    "who'll",
    'watch',
    'o-',
    'ver',
    'me',
    '',
    '',
];

const LAST_LYRICS = [
    "Won't",
    'you',
    'tell',
    'him',
    'please',
    'to',
    'put',
    'on',
    'some',
    'speed,',
    'Fol-',
    'low',
    'my',
    'lead,',
    'oh,',
    'how',
    'I',
    'need',
    'Some-',
    'one',
    'to',
    'watch',
    'o-',
    'ver',
    'me',
    '',
    '',
];

const BRIDGE = [
    ['Ab4', 1, 'Al-', 'Ab'],
    ['Bb4', 1, 'though'],
    ['C5', 1, 'he'],
    ['D5', 1, 'may'],
    ['Eb5', 1, 'not', 'Ab'],
    ['D5', 1, 'be'],
    ['C5', 1, 'the'],
    ['Bb4', 1, 'man'],
    ['Ab4', 1, 'some', 'Eb'],
    ['G4', 1, 'girls'],
    ['F4', 1, 'think'],
    ['Eb4', 1, 'of'],
    ['D4', 1, 'as', 'Eb'],
    ['Eb4', 1, 'hand-'],
    ['F4', 2, 'some'],
    ['F4', 1, 'To', 'D7'],
    ['G4', 1, 'my'],
    ['A4', 1, 'heart'],
    ['B4', 1, 'he'],
    ['C5', 1, 'car-', 'G7'],
    ['B4', 1, 'ries'],
    ['A4', 1, 'the'],
    ['G4', 1, 'key'],
    ['G4', 1, '', 'C7'],
    ['A4', 1, ''],
    ['G4', 1, ''],
    ['E4', 1, ''],
    ['F4', 2, '', 'F7'],
    ['D4', 1, '', 'Bb7'],
    ['F4', 1, ''],
];

function withLyrics(events, lyrics) {
    if (!lyrics) return events;
    return events.map((event, index) => {
        const next = event.slice();
        next[2] = lyrics[index] ?? '';
        return next;
    });
}

function buildSomeoneToWatchOverMe() {
    const parts = [
        { events: A_BODY, startBar: 1 },
        { events: A_TURNAROUND, startBar: 8 },
        { events: withLyrics(A_BODY, A2_LYRICS), startBar: 9 },
        { events: A_RESOLVE, startBar: 16 },
        { events: BRIDGE, startBar: 17 },
        { events: withLyrics(A_BODY, LAST_LYRICS), startBar: 25 },
        { events: A_RESOLVE, startBar: 32 },
    ];

    const notes = [];
    let id = 1;
    let beat = 0;

    for (const part of parts) {
        let bar = part.startBar;
        let beatInBar = 0;
        for (const [pitch, beats, lyric = '', chord] of part.events) {
            const fingering = FINGER[pitch];
            if (!fingering) throw new Error(`Missing fingering for ${pitch}`);
            const [string, finger] = fingering;
            notes.push({
                id: id++,
                string,
                pitch,
                finger,
                startTime: Math.round(LEAD_IN + beat * Q),
                duration: Math.round(beats * Q),
                lyric,
                bar,
                ...(chord ? { chord } : {}),
                role: 'melody',
            });
            beat += beats;
            beatInBar += beats;
            if (beatInBar >= 4 - 1e-6) {
                beatInBar = 0;
                bar += 1;
            }
        }
    }

    const noteAtBar = (bar) => notes.find((note) => note.bar === bar);
    const sections = [
        {
            id: 'a',
            label: 'A',
            title: "A — There's a somebody",
            bars: [1, 8],
            startNote: noteAtBar(1).id,
            startTime: noteAtBar(1).startTime,
        },
        {
            id: 'a-repeat',
            label: 'A',
            title: "A — I'm a little lamb",
            bars: [9, 16],
            startNote: noteAtBar(9).id,
            startTime: noteAtBar(9).startTime,
        },
        {
            id: 'bridge',
            label: 'B',
            title: 'B — Although he may',
            bars: [17, 24],
            startNote: noteAtBar(17).id,
            startTime: noteAtBar(17).startTime,
        },
        {
            id: 'last-a',
            label: 'A',
            title: "A — Won't you tell him",
            bars: [25, 32],
            startNote: noteAtBar(25).id,
            startTime: noteAtBar(25).startTime,
        },
    ];

    const last = notes[notes.length - 1];
    const firstPhraseEnd = notes.filter((note) => note.bar <= 8).at(-1);

    return {
        id: 'someone-to-watch-over-me',
        instrument: 'viotin',
        title: 'Someone to Watch Over Me',
        shortTitle: 'Watch Over Me',
        composer: 'George Gershwin / Ira Gershwin',
        key: 'Eb major',
        defaultTempo: 66,
        description:
            'Public-domain refrain (United States, 2022) of the 1926 chorus, in Eb major. Slow ballad at 66 BPM, counted in 4/4 — the 1926 print is cut time. First position on the Viotin, with the cadence dropping to Bb on the G string.',
        timeSignature: '4/4',
        techniques: [
            'first position',
            'string crossing',
            'half finger',
            'slow ballad',
        ],
        chartSummary:
            'Eb major · 4/4 · slow ballad · AABA refrain · 32 bars · concert pitch',
        chartBlurb:
            'Lead sheet for the refrain. Chord symbols sit on the staff and in the chart. The melody is the chorus, in first position.',
        sections,
        notes,
        lesson: {
            slowTempo: 48,
            balladTempo: 66,
            steps: [
                {
                    id: 'hook',
                    title: '1. Opening hook, slowly',
                    startNote: 1,
                    endNote: 9,
                    tempo: 48,
                },
                {
                    id: 'phrase',
                    title: '2. First phrase',
                    startNote: 1,
                    endNote: firstPhraseEnd.id,
                    tempo: 56,
                },
                {
                    id: 'refrain',
                    title: '3. Full refrain',
                    startNote: 1,
                    endNote: last.id,
                    tempo: 66,
                },
            ],
        },
        tutorial: {
            sectionTitle: 'Refrain in first position',
            level: 'Beginner ballad · Eb major · 66 BPM',
            steps: [
                'Loop step 1 at slow practice (48 BPM). The hook is Eb F G Bb, then C Eb F F, and the next Eb. Eb4 is low 1 on D, Bb4 is low 1 on A, Eb5 is high 3 on A, and F5 is low 1 on E.',
                'Step 2 is the whole first phrase, still easy to loop. After “me”, leap up a fifth from Eb4 to Bb4, then drop an octave to Bb3 (low 2 on G). That drop is the workout.',
                'Step 3 is the full refrain at the ballad tempo (66). The bridge adds open A and first finger on A for B, and first finger on D for E. Turn Loop off when you want to play it straight through.',
            ],
            attribution:
                'Music by George Gershwin, lyrics by Ira Gershwin, from Oh, Kay! (1926).',
            sourceUrl: 'https://piano.org/songs/someone-to-watch-over-me/',
            sourcePageUrl: 'https://piano.org/songs/someone-to-watch-over-me/',
            license: 'Public domain in the United States (published 1926)',
            licenseUrl: 'https://piano.org/songs/someone-to-watch-over-me/',
            changes:
                'Refrain only, set in first position for G3 D4 A4 E5. Counted here as a slow 4/4 ballad. Chord symbols follow the usual Eb changes.',
        },
    };
}

module.exports = {
    FINGER,
    someoneToWatchOverMe: buildSomeoneToWatchOverMe(),
};
