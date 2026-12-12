/**
 * Game of Thrones main title — Ramin Djawadi.
 * PRIVATE DEMO. The theme is copyrighted. privateDemo keeps it out of the
 * static catalog that GitHub Pages publishes. Play it from the full studio
 * on this branch only.
 *
 * C minor, 3/4, about 90 BPM. First position on G3 D4 A4 E5.
 * The opening hook is the rise C–Eb–F–G–C. The phrase answers by stepping
 * down, then climbs again and resolves. A second pass ends on open G.
 */

const Q = 833;
const LEAD_IN = 1200;

const FINGER = {
    G3: ['3', 0],
    C4: ['3', 3],
    D4: ['2', 0],
    Eb4: ['2', 0.5],
    F4: ['2', 1.5],
    G4: ['2', 3],
    Ab4: ['2', 3.5],
    Bb4: ['1', 0.5],
    C5: ['1', 2],
    D5: ['1', 3],
};

// Four bars. The held C5 is the top of the hook.
const HOOK = [
    ['C4', 1, '', 'Cm'],
    ['Eb4', 1, ''],
    ['F4', 1, ''],
    ['G4', 1, '', 'Cm'],
    ['C5', 2, ''],
    ['Bb4', 1, '', 'Cm'],
    ['Ab4', 1, ''],
    ['G4', 1, ''],
    ['F4', 1, '', 'Cm'],
    ['Eb4', 1, ''],
    ['D4', 1, ''],
];

const PHRASE = [
    ['Eb4', 1, '', 'Ab'],
    ['F4', 1, ''],
    ['G4', 1, ''],
    ['Ab4', 1, '', 'Ab'],
    ['Bb4', 1, ''],
    ['C5', 1, ''],
    ['D5', 2, '', 'Bb'],
    ['C5', 1, ''],
    ['Bb4', 1, '', 'Cm'],
    ['Ab4', 1, ''],
    ['G4', 1, ''],
    ['F4', 1, '', 'Cm'],
    ['Eb4', 1, ''],
    ['D4', 1, ''],
    ['C4', 3, '', 'Cm'],
];

const PHRASE_FINAL = PHRASE.slice(0, -1).concat([
    ['C4', 2, '', 'Cm'],
    ['G3', 1, ''],
]);

function buildGameOfThronesTheme() {
    const parts = [
        { events: HOOK, startBar: 1 },
        { events: PHRASE, startBar: 5 },
        { events: HOOK, startBar: 11 },
        { events: PHRASE_FINAL, startBar: 15 },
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
            if (beatInBar >= 3 - 1e-6) {
                beatInBar = 0;
                bar += 1;
            }
        }
    }

    const noteAtBar = (bar) => notes.find((note) => note.bar === bar);
    const sections = [1, 5, 11, 15].map((bar, index) => {
        const titles = [
            'Opening hook',
            'Main phrase',
            'Opening hook again',
            'Main phrase, open G',
        ];
        const labels = ['Hook', 'Theme', 'Hook', 'Theme'];
        const spans = [
            [1, 4],
            [5, 10],
            [11, 14],
            [15, 20],
        ];
        return {
            id: ['hook', 'phrase', 'hook-2', 'phrase-2'][index],
            label: labels[index],
            title: titles[index],
            bars: spans[index],
            startNote: noteAtBar(bar).id,
            startTime: noteAtBar(bar).startTime,
        };
    });

    const hookTop = notes.find(
        (note) => note.pitch === 'C5' && note.duration === Q * 2,
    );
    const firstPhraseEnd = notes.filter((note) => note.bar <= 10).at(-1);
    const last = notes[notes.length - 1];

    return {
        id: 'game-of-thrones-theme',
        privateDemo: true,
        copyrighted: true,
        instrument: 'viotin',
        title: 'Game of Thrones Main Title (private demo)',
        shortTitle: 'GoT theme (private)',
        composer: 'Ramin Djawadi',
        key: 'C minor',
        defaultTempo: 90,
        description:
            'PRIVATE DEMO — copyrighted main title theme. Not for the public site. C minor, 3/4, about 90 BPM. First-position hook and main phrase on the lighted fretboard: powerful, easy, and a workout when you loop it.',
        timeSignature: '3/4',
        techniques: [
            'first position',
            'string crossing',
            'half finger',
            'private demo',
        ],
        chartSummary:
            'C minor · 3/4 · about 90 BPM · hook and main phrase · private demo',
        chartBlurb:
            'Private demo of the copyrighted main title. Chord symbols are a simple Cm / Ab / Bb frame for the refrain. Do not publish this chart.',
        sections,
        notes,
        lesson: {
            slowTempo: 60,
            balladTempo: 90,
            steps: [
                {
                    id: 'hook',
                    title: '1. Opening riff, slowly',
                    startNote: 1,
                    endNote: hookTop.id,
                    tempo: 60,
                },
                {
                    id: 'phrase',
                    title: '2. Full phrase',
                    startNote: 1,
                    endNote: firstPhraseEnd.id,
                    tempo: 72,
                },
                {
                    id: 'full',
                    title: '3. Full tempo',
                    startNote: 1,
                    endNote: last.id,
                    tempo: 90,
                },
            ],
        },
        tutorial: {
            sectionTitle: 'Private demo — do not publish',
            level: 'Beginner · C minor · 90 BPM',
            steps: [
                'Step 1 is only the rise: C Eb F G, then the long C on the A string. Eb is low 1 on D, C4 is 3 on G, C5 is 2 on A.',
                'Step 2 adds the step down (Bb Ab G, then F Eb D) and the climb through Ab and D5. Bb is low 1 on A. Ab is high 3 on D.',
                'Step 3 is both passes at 90. The second ending drops to open G. Loop it for the workout. The fingerboard lights the next note from this chart. This theme stays off the public site.',
            ],
            attribution:
                'Main title theme by Ramin Djawadi. Copyrighted. Private practice demo only.',
            sourceUrl: 'https://www.ramindjawadi.com/',
            sourcePageUrl: 'https://www.ramindjawadi.com/',
            license: 'Copyrighted — not for public distribution',
            licenseUrl: 'https://www.ramindjawadi.com/',
            changes:
                'Beginner first-position setting of the hook and main phrase in C minor. Not a licensed publication.',
        },
    };
}

module.exports = {
    FINGER,
    gameOfThronesTheme: buildGameOfThronesTheme(),
};
