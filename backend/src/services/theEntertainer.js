/**
 * The Entertainer — Scott Joplin (1902). Public domain.
 *
 * Melody checked against the first edition:
 * St. Louis: John Stark & Son, 1902. Plate 10-4. "Not fast." 2/4, C major.
 * Scan: IMSLP #02607 (Library of Congress copy, scanned 2006),
 * https://imslp.org/wiki/The_Entertainer_(Joplin,_Scott)
 *
 * The piano writes the tune in octaves. This lesson plays the octave that
 * sits in second position on G3 D4 A4 E5, still in C major:
 * the intro is the printed upper voice (A4–E5); the A and B strains are
 * one octave below the piano's highest voice (B3–E5). No open strings,
 * no shift. A close 4th finger (F, a half step above E) is finger 4.
 * Half steps between the normal fingers are .5 (C#, D#, F#, G#).
 *
 * Covered: the 4-bar intro, the well-known A strain played twice (Joplin's
 * repeat), and the opening 8 bars of the B strain. Strains C and D, and
 * the piano's inner voices, are not in this lesson.
 *
 * Chord symbols are a practice frame. The 1902 page has no chord symbols.
 */

const Q = 833;
const LEAD_IN = 1200;

// Second position, C major. string 0=E, 1=A, 2=D, 3=G.
const FINGER = {
    B3: ['3', 1],
    C4: ['3', 2],
    'C#4': ['3', 2.5],
    D4: ['3', 3],
    'D#4': ['3', 3.5],
    E4: ['3', 4],
    F4: ['2', 1],
    'F#4': ['2', 1.5],
    G4: ['2', 2],
    'G#4': ['2', 2.5],
    A4: ['2', 3],
    'A#4': ['2', 3.5],
    B4: ['2', 4],
    C5: ['1', 1],
    'C#5': ['1', 1.5],
    D5: ['1', 2],
    'D#5': ['1', 2.5],
    E5: ['1', 3],
};

const sixteenths = (pitches) => pitches.map((pitch) => [pitch, 0.25, '']);

const INTRO = [
    ['C', ...sixteenths(['E5', 'C5', 'D5', 'E5', 'C5', 'A4', 'B4', 'C5'])],
    ['C', ...sixteenths(['D5', 'E5', 'C5', 'A4', 'B4', 'C5', 'D5', 'E5'])],
    ['G', ['C5', 0.5, ''], ['E5', 0.5, ''], ['C5', 0.25, ''], ['A4', 0.25, ''], ['B4', 0.25, ''], ['C5', 0.25, '']],
    ['G', ['E5', 1, ''], ['D#5', 0.5, ''], ['rest', 0.5, '']],
];

// The whistled A strain, one octave below the piano's top voice.
const A_STRAIN = [
    ['C', ['E4', 0.5, ''], ['E4', 0.5, ''], ['C4', 0.25, ''], ['E4', 0.25, ''], ['G4', 0.25, ''], ['C5', 0.25, '']],
    ['C', ['E5', 0.5, ''], ['D5', 0.5, ''], ['C5', 0.5, ''], ['A4', 0.5, '']],
    ['G', ['G4', 1.5, ''], ['E4', 0.5, '']],
    ['G', ['D4', 0.5, ''], ['D4', 0.5, ''], ['B3', 0.25, ''], ['D4', 0.25, ''], ['F4', 0.25, ''], ['A4', 0.25, '']],
    ['C', ['C5', 0.5, ''], ['B4', 0.5, ''], ['A4', 0.5, ''], ['F4', 0.5, '']],
    ['C', ['E4', 1.5, ''], ['C4', 0.5, '']],
    ['F', ['E4', 0.5, ''], ['E4', 0.5, ''], ['C4', 0.25, ''], ['E4', 0.25, ''], ['G4', 0.25, ''], ['C5', 0.25, '']],
    ['C', ['E4', 2, '']],
];

// Opening of the B strain, same octave, still in second position.
const B_STRAIN = [
    ['C', ['G4', 0.5, ''], ['G4', 0.5, ''], ['E4', 0.25, ''], ['G4', 0.25, ''], ['C5', 0.25, ''], ['E5', 0.25, '']],
    ['G', ['D5', 0.5, ''], ['C5', 0.5, ''], ['B4', 0.5, ''], ['G4', 0.5, '']],
    ['C', ['A4', 1, ''], ['G4', 0.5, ''], ['E4', 0.5, '']],
    ['G', ['G4', 2, '']],
    ['C', ['G4', 0.5, ''], ['G4', 0.5, ''], ['E4', 0.25, ''], ['G4', 0.25, ''], ['C5', 0.25, ''], ['E5', 0.25, '']],
    ['F', ['D5', 0.5, ''], ['C5', 0.5, ''], ['A4', 0.5, ''], ['F4', 0.5, '']],
    ['C', ['G4', 1, ''], ['E4', 0.5, ''], ['D4', 0.5, '']],
    ['C', ['C4', 2, '']],
];

function buildTheEntertainer() {
    const parts = [
        { id: 'intro', label: 'Intro', title: 'Intro — Not fast', bars: [1, 4], events: INTRO },
        { id: 'a', label: 'A', title: 'A strain', bars: [5, 12], events: A_STRAIN },
        { id: 'a-repeat', label: 'A', title: 'A strain, repeat', bars: [13, 20], events: A_STRAIN },
        { id: 'b', label: 'B', title: 'B strain, opening', bars: [21, 28], events: B_STRAIN },
    ];

    const notes = [];
    const sections = [];
    let id = 1;
    let beat = 0;
    let bar = 1;
    let phraseStart = null;
    let phraseEnd = null;

    for (const part of parts) {
        sections.push({
            id: part.id,
            label: part.label,
            title: part.title,
            bars: part.bars,
            startNote: id,
            startTime: Math.round(LEAD_IN + beat * Q),
        });
        for (const barEvents of part.events) {
            const [chord, ...events] = barEvents;
            let sum = 0;
            if (part.id === 'a' && phraseStart == null) phraseStart = id;
            events.forEach(([pitch, beats, lyric], eventIndex) => {
                sum += beats;
                const isRest = pitch === 'rest';
                const fingering = isRest ? ['1', 0] : FINGER[pitch];
                if (!fingering) throw new Error(`Missing second-position fingering for ${pitch}`);
                notes.push({
                    id: id++,
                    string: fingering[0],
                    pitch: isRest ? 'rest' : pitch,
                    finger: fingering[1],
                    position: 2,
                    startTime: Math.round(LEAD_IN + beat * Q),
                    duration: Math.round(beats * Q),
                    lyric,
                    bar,
                    ...(eventIndex === 0 ? { chord } : {}),
                    role: isRest ? 'rest' : 'melody',
                });
                beat += beats;
            });
            if (Math.abs(sum - 2) > 1e-6) {
                throw new Error(`Bar ${bar} sums to ${sum}, not 2`);
            }
            if (part.id === 'a') phraseEnd = id - 1;
            bar += 1;
        }
    }

    const last = notes[notes.length - 1];

    return {
        id: 'the-entertainer',
        instrument: 'viotin',
        title: 'The Entertainer',
        shortTitle: 'The Entertainer',
        composer: 'Scott Joplin',
        key: 'C major',
        defaultTempo: 84,
        description:
            'Public-domain rag from the 1902 John Stark edition, C major, second position. Joplin marked it "Not fast." Intro, the A strain played twice, and the opening of the B strain. The piano octaves are reduced to the octave that stays in one hand position.',
        timeSignature: '2/4',
        techniques: [
            'second position',
            'ragtime',
            'sixteenth notes',
            'half finger',
        ],
        chartSummary:
            'C major · 2/4 · Not fast · intro, A with repeat, opening of B · second position',
        chartBlurb:
            'Melody from the 1902 John Stark print (plate 10-4). Chord symbols are a practice frame; the page has no chord symbols. Played in second position, in the octave that fits the hand.',
        sections,
        notes,
        lesson: {
            slowTempo: 56,
            balladTempo: 84,
            fullTempoLabel: 'Ragtime tempo',
            steps: [
                {
                    id: 'hook',
                    title: '1. Intro hook, slowly',
                    startNote: 1,
                    endNote: 8,
                    tempo: 56,
                },
                {
                    id: 'phrase',
                    title: '2. A strain',
                    startNote: phraseStart,
                    endNote: phraseEnd,
                    tempo: 72,
                },
                {
                    id: 'full',
                    title: '3. Intro, A twice, and B',
                    startNote: 1,
                    endNote: last.id,
                    tempo: 84,
                },
            ],
        },
        tutorial: {
            sectionTitle: 'Second position, not fast',
            level: 'C major · 2/4 · quarter = 84',
            steps: [
                'The hand stays in second position: 1st finger on B (G string), F (D string), and C (A string). Do not drop back to first position for these notes.',
                'Step 1 is only the first bar of the intro, the sixteenth-note turn E C D E C A B C. A is 3 on D, B is 4 on D, C is 1 on A, D is 2 on A, E is 3 on A.',
                'Step 2 is the A strain, the tune people whistle, one octave below the piano\'s top voice so it stays in this position. Step 3 adds the repeat and the opening of B. Joplin wrote "Not fast"; 84 is the rag, 56 is the slow practice.',
            ],
            attribution:
                'Scott Joplin, The Entertainer, a rag time two-step. St. Louis: John Stark & Son, 1902. Plate 10-4. Dedicated to James Brown and his Mandolin Club.',
            sourceUrl: 'https://imslp.org/wiki/The_Entertainer_(Joplin,_Scott)',
            sourcePageUrl: 'https://imslp.org/wiki/The_Entertainer_(Joplin,_Scott)',
            license: 'Public domain (published 1902)',
            licenseUrl: 'https://imslp.org/wiki/The_Entertainer_(Joplin,_Scott)',
            changes:
                'Intro, A strain with the written repeat, and the opening of B, as a single line in second position. Piano octaves and later strains are omitted. The A and B strains are one octave below the piano\'s highest voice.',
        },
    };
}

module.exports = {
    FINGER,
    theEntertainer: buildTheEntertainer(),
};
