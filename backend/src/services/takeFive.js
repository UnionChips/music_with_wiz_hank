const Q = 833;

const FINGER = {
    A3: ['3', 1],
    B3: ['3', 2],
    C4: ['3', 3],
    'C#4': ['3', 4],
    D4: ['2', 0],
    E4: ['2', 1],
    'F#4': ['2', 2],
    G4: ['2', 3],
    A4: ['1', 0],
    'A#4': ['1', 1],
    B4: ['1', 1],
    C5: ['1', 2],
    'C#5': ['1', 2],
    D5: ['1', 3],
    'D#5': ['1', 4],
    E5: ['0', 0],
    'F#5': ['0', 1],
    G5: ['0', 2],
};

// Transcribed from the owner's Violin Republic sheet (Take Five (Violin).pdf).
// Bar 1 is a whole-measure rest. Small noteheads before some Ds are grace notes.
const BARS = [
    [{ rest: true, beats: 5 }],
    [
        { rest: true, beats: 3.0 },
        { pitch: 'B3', beats: 0.75 },
        { pitch: 'E4', beats: 0.25 },
        { pitch: 'G4', beats: 0.75 },
        { pitch: 'A4', beats: 0.25 },
    ],
    [
        { pitch: 'A#4', beats: 0.75 },
        { pitch: 'B4', beats: 0.25 },
        { pitch: 'A#4', beats: 0.75 },
        { pitch: 'A4', beats: 0.25 },
        { pitch: 'G4', beats: 1.0 },
        { pitch: 'B3', beats: 1.0 },
        { pitch: 'C4', beats: 0.125, grace: true },
        { pitch: 'C#4', beats: 0.125, grace: true },
        { pitch: 'D4', beats: 0.75 },
    ],
    [
        { pitch: 'E4', beats: 3.0 },
        { pitch: 'F#4', beats: 0.25 },
        { pitch: 'G4', beats: 0.25 },
        { pitch: 'F#4', beats: 0.25 },
        { pitch: 'E4', beats: 0.25 },
        { pitch: 'D4', beats: 1.0 },
    ],
    [
        { pitch: 'E4', beats: 3.0 },
        { pitch: 'D4', beats: 0.25 },
        { pitch: 'E4', beats: 0.25 },
        { pitch: 'D4', beats: 0.25 },
        { pitch: 'B3', beats: 0.25 },
        { pitch: 'A3', beats: 1.0 },
    ],
    [
        { pitch: 'B3', beats: 3.0 },
        { pitch: 'B3', beats: 0.75 },
        { pitch: 'E4', beats: 0.25 },
        { pitch: 'G4', beats: 0.75 },
        { pitch: 'A4', beats: 0.25 },
    ],
    [
        { pitch: 'A#4', beats: 0.75 },
        { pitch: 'B4', beats: 0.25 },
        { pitch: 'A#4', beats: 0.75 },
        { pitch: 'A4', beats: 0.25 },
        { pitch: 'G4', beats: 1.0 },
        { pitch: 'B3', beats: 1.0 },
        { pitch: 'C4', beats: 0.125, grace: true },
        { pitch: 'C#4', beats: 0.125, grace: true },
        { pitch: 'D4', beats: 0.75 },
    ],
    [
        { pitch: 'E4', beats: 3.0 },
        { pitch: 'D4', beats: 0.25 },
        { pitch: 'E4', beats: 0.25 },
        { pitch: 'D4', beats: 0.25 },
        { pitch: 'B3', beats: 0.25 },
        { pitch: 'A3', beats: 1.0 },
    ],
    [
        { pitch: 'B3', beats: 3.0 },
        { pitch: 'F#4', beats: 0.25 },
        { pitch: 'G4', beats: 0.25 },
        { pitch: 'F#4', beats: 0.25 },
        { pitch: 'E4', beats: 0.25 },
        { pitch: 'D4', beats: 1.0 },
    ],
    [
        { pitch: 'E4', beats: 3.0 },
        { pitch: 'E4', beats: 1.0 },
        { rest: true, beats: 1.0 },
    ],
    [
        { pitch: 'E5', beats: 0.75 },
        { pitch: 'G5', beats: 0.25 },
        { rest: true, beats: 0.75 },
        { pitch: 'E5', beats: 0.25 },
        { pitch: 'C5', beats: 1.0 },
        { pitch: 'A4', beats: 0.75 },
        { pitch: 'B4', beats: 0.25 },
        { pitch: 'C5', beats: 0.75 },
        { pitch: 'C#5', beats: 0.25 },
    ],
    [
        { pitch: 'D5', beats: 0.75 },
        { pitch: 'F#5', beats: 0.25 },
        { rest: true, beats: 0.75 },
        { pitch: 'D5', beats: 0.25 },
        { pitch: 'B4', beats: 1.0 },
        { pitch: 'G4', beats: 0.75 },
        { pitch: 'A4', beats: 0.25 },
        { pitch: 'A#4', beats: 0.75 },
        { pitch: 'B4', beats: 0.25 },
    ],
    [
        { pitch: 'C5', beats: 0.75 },
        { pitch: 'E5', beats: 0.25 },
        { rest: true, beats: 0.75 },
        { pitch: 'C5', beats: 0.25 },
        { pitch: 'A4', beats: 1.0 },
        { pitch: 'F#4', beats: 0.75 },
        { pitch: 'G4', beats: 0.25 },
        { pitch: 'A4', beats: 0.75 },
        { pitch: 'A#4', beats: 0.25 },
    ],
    [
        { pitch: 'B4', beats: 0.75 },
        { pitch: 'A#4', beats: 0.25 },
        { pitch: 'B4', beats: 0.75 },
        { pitch: 'C5', beats: 0.25 },
        { pitch: 'D5', beats: 1.0 },
        { pitch: 'D5', beats: 0.75 },
        { pitch: 'C#5', beats: 0.25 },
        { pitch: 'D5', beats: 0.75 },
        { pitch: 'D#5', beats: 0.25 },
    ],
    [
        { pitch: 'E5', beats: 0.75 },
        { pitch: 'G5', beats: 0.25 },
        { rest: true, beats: 0.75 },
        { pitch: 'E5', beats: 0.25 },
        { pitch: 'C5', beats: 1.0 },
        { pitch: 'A4', beats: 0.75 },
        { pitch: 'B4', beats: 0.25 },
        { pitch: 'C5', beats: 0.75 },
        { pitch: 'C#5', beats: 0.25 },
    ],
    [
        { pitch: 'D5', beats: 0.75 },
        { pitch: 'F#5', beats: 0.25 },
        { rest: true, beats: 0.75 },
        { pitch: 'D5', beats: 0.25 },
        { pitch: 'B4', beats: 1.0 },
        { pitch: 'G4', beats: 0.75 },
        { pitch: 'A4', beats: 0.25 },
        { pitch: 'A#4', beats: 0.75 },
        { pitch: 'B4', beats: 0.25 },
    ],
    [
        { pitch: 'C5', beats: 0.75 },
        { pitch: 'E5', beats: 0.25 },
        { rest: true, beats: 0.75 },
        { pitch: 'C5', beats: 0.25 },
        { pitch: 'A4', beats: 1.0 },
        { pitch: 'F#4', beats: 0.75 },
        { pitch: 'A4', beats: 0.25 },
        { pitch: 'D5', beats: 0.75 },
        { pitch: 'C5', beats: 0.25 },
    ],
    [
        { pitch: 'B4', beats: 3.0 },
        { rest: true, beats: 1.0 },
        { pitch: 'G4', beats: 0.75 },
        { pitch: 'A4', beats: 0.25 },
    ],
    [
        { pitch: 'A#4', beats: 0.75 },
        { pitch: 'B4', beats: 0.25 },
        { pitch: 'A#4', beats: 0.75 },
        { pitch: 'A4', beats: 0.25 },
        { pitch: 'G4', beats: 1.0 },
        { pitch: 'B3', beats: 1.0 },
        { pitch: 'C4', beats: 0.125, grace: true },
        { pitch: 'C#4', beats: 0.125, grace: true },
        { pitch: 'D4', beats: 0.75 },
    ],
    [
        { pitch: 'E4', beats: 3.0 },
        { pitch: 'F#4', beats: 0.25 },
        { pitch: 'G4', beats: 0.25 },
        { pitch: 'F#4', beats: 0.25 },
        { pitch: 'E4', beats: 0.25 },
        { pitch: 'D4', beats: 1.0 },
    ],
    [
        { pitch: 'E4', beats: 3.0 },
        { pitch: 'D4', beats: 0.25 },
        { pitch: 'E4', beats: 0.25 },
        { pitch: 'D4', beats: 0.25 },
        { pitch: 'B3', beats: 0.25 },
        { pitch: 'A3', beats: 1.0 },
    ],
    [
        { pitch: 'B3', beats: 3.0 },
        { pitch: 'B3', beats: 0.75 },
        { pitch: 'E4', beats: 0.25 },
        { pitch: 'G4', beats: 0.75 },
        { pitch: 'A4', beats: 0.25 },
    ],
    [
        { pitch: 'A#4', beats: 0.75 },
        { pitch: 'B4', beats: 0.25 },
        { pitch: 'A#4', beats: 0.75 },
        { pitch: 'A4', beats: 0.25 },
        { pitch: 'G4', beats: 1.0 },
        { pitch: 'B3', beats: 1.0 },
        { pitch: 'C4', beats: 0.125, grace: true },
        { pitch: 'C#4', beats: 0.125, grace: true },
        { pitch: 'D4', beats: 0.75 },
    ],
    [
        { pitch: 'E4', beats: 3.0 },
        { pitch: 'D4', beats: 0.25 },
        { pitch: 'E4', beats: 0.25 },
        { pitch: 'D4', beats: 0.25 },
        { pitch: 'B3', beats: 0.25 },
        { pitch: 'A3', beats: 1.0 },
    ],
    [
        { pitch: 'B3', beats: 3.0 },
        { pitch: 'F#4', beats: 0.25 },
        { pitch: 'G4', beats: 0.25 },
        { pitch: 'F#4', beats: 0.25 },
        { pitch: 'E4', beats: 0.25 },
        { pitch: 'D4', beats: 1.0 },
    ],
    [
        { pitch: 'E4', beats: 3.0 },
        { pitch: 'B3', beats: 0.75 },
        { pitch: 'E4', beats: 0.25 },
        { pitch: 'G4', beats: 0.75 },
        { pitch: 'A4', beats: 0.25 },
    ],
    [
        { pitch: 'E4', beats: 3.0 },
        { pitch: 'E4', beats: 1.0 },
        { rest: true, beats: 1.0 },
    ],
    [
        { rest: true, beats: 3.0 },
        { pitch: 'D4', beats: 0.25 },
        { pitch: 'E4', beats: 0.25 },
        { pitch: 'D4', beats: 0.25 },
        { pitch: 'B3', beats: 0.25 },
        { pitch: 'A3', beats: 1.0 },
    ],
    [
        { pitch: 'B3', beats: 3.0 },
        { pitch: 'B3', beats: 1.0 },
        { rest: true, beats: 1.0 },
    ],
    [
        { rest: true, beats: 3.0 },
        { pitch: 'D4', beats: 0.25 },
        { pitch: 'E4', beats: 0.25 },
        { pitch: 'D4', beats: 0.25 },
        { pitch: 'B3', beats: 0.25 },
        { pitch: 'A3', beats: 1.0 },
    ],
    [
        { pitch: 'B3', beats: 3.0 },
        { pitch: 'B3', beats: 1.0 },
        { rest: true, beats: 1.0 },
    ],
    [
        { rest: true, beats: 3.0 },
        { pitch: 'F#4', beats: 0.25 },
        { pitch: 'G4', beats: 0.25 },
        { pitch: 'F#4', beats: 0.25 },
        { pitch: 'E4', beats: 0.25 },
        { pitch: 'D4', beats: 1.0 },
    ],
    [
        { pitch: 'E4', beats: 3.0 },
        { pitch: 'E4', beats: 2.0 },
    ],
    [
        { pitch: 'E4', beats: 3.0 },
        { pitch: 'E4', beats: 2.0 },
    ],
    [
        { pitch: 'E4', beats: 3.0 },
        { rest: true, beats: 2.0 },
    ],
];

const SECTION_AT = {
    1: { id: 'intro', title: 'Intro (bars 1-2)', label: 'Intro' },
    3: { id: 'head', title: 'Repeated section (bars 3-25)', label: 'A' },
    26: { id: 'ending-1', title: '1st ending (bar 26)', label: '1.' },
    27: { id: 'ending-2', title: '2nd ending (bars 27-35)', label: '2.' },
};

function buildTakeFive() {
    const notes = [];
    const sections = [];
    let id = 1;
    let beat = 0;
    BARS.forEach((bar, index) => {
        const barNumber = index + 1;
        const section = SECTION_AT[barNumber];
        if (section) sections.push({ ...section, startNote: id });
        bar.forEach((event) => {
            const startTime = Math.round(1200 + beat * Q);
            const duration = Math.round(event.beats * Q);
            if (event.rest) {
                notes.push({
                    id,
                    pitch: 'rest',
                    role: 'rest',
                    lyric: 'rest',
                    bar: barNumber,
                    startTime,
                    duration,
                    beats: event.beats,
                });
            } else {
                const [string, finger] = FINGER[event.pitch];
                notes.push({
                    id,
                    string,
                    pitch: event.pitch,
                    finger,
                    lyric: event.grace ? 'grace' : '',
                    role: event.grace ? 'grace' : 'melody',
                    bar: barNumber,
                    startTime,
                    duration,
                    beats: event.beats,
                });
            }
            beat += event.beats;
            id += 1;
        });
    });
    return { notes, sections };
}

const TAKE_FIVE = buildTakeFive();

const takeFiveSong = {
    id: 'take-five',
    instrument: 'viotin',
    title: 'Take Five (Paul Desmond)',
    shortTitle: 'Take Five',
    composer: 'Paul Desmond · Arrangement: Violin Republic',
    key: '1 sharp',
    defaultTempo: 144,
    description:
        "DRAFT — personal practice, not a published lesson. Transcribed from the owner's Violin Republic violin sheet: treble clef, 1 sharp, 5/4, Quite fast, 35 bars. Bar 1 is a whole-measure rest. Repeat begins at bar 3; 1st ending is bar 26, then go back to bar 3 and take the 2nd ending (bars 27-35). Grace notes are marked grace.",
    timeSignature: '5/4',
    techniques: ['5/4', 'grace notes', 'first position', 'draft'],
    sections: TAKE_FIVE.sections,
    notes: TAKE_FIVE.notes,
};

module.exports = { takeFiveSong, buildTakeFive };
