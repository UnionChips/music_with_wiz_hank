const { takeFiveSong } = require('./takeFive');

const Q = 833;

const makeNote = (id, string, pitch, finger, beat, durationBeats = 1, lyric = '') => ({
    id,
    string,
    pitch,
    finger,
    startTime: Math.round(1200 + beat * Q),
    duration: Math.round(durationBeats * Q),
    lyric,
});

const buildMelody = (pattern, repeats = 1) => {
    const notes = [];
    let id = 1;
    let beat = 0;
    for (let repeat = 0; repeat < repeats; repeat += 1) {
        for (const item of pattern) {
            const [string, pitch, finger, durationBeats = 1, lyric = ''] = item;
            notes.push(makeNote(id++, string, pitch, finger, beat, durationBeats, lyric));
            beat += durationBeats;
        }
    }
    return notes;
};

// Full score transcription from the supplied image. The final 3/4 cadence is
// included as its own section so the song does not stop after the first chorus.
const TAKE_ME_OUT_PATTERNS = [
    [
        ['3', 'C4', 3, 1, 'Take'], ['1', 'C5', 2, 1, 'me'], ['1', 'A4', 0, 1, 'out'],
        ['2', 'G4', 3, 1, 'to'], ['2', 'E4', 1, 1, 'the'], ['2', 'G4', 3, 1, 'ball'],
        ['2', 'D4', 0, 2, 'game'],
    ],
    [
        ['3', 'C4', 3, 1, 'Take'], ['1', 'C5', 2, 1, 'me'], ['1', 'A4', 0, 1, 'out'],
        ['2', 'G4', 3, 1, 'with'], ['2', 'E4', 1, 1, 'the'], ['2', 'G4', 3, 2, 'crowd'],
        ['2', 'G4', 3, 2, ''],
    ],
    [
        ['3', 'A3', 1, 1, 'Buy'], ['3', 'G#3', 1, 1, 'me'], ['3', 'A3', 1, 1, 'some'],
        ['2', 'E4', 1, 1, 'pea-nuts'], ['2', 'F4', 2, 1, 'and'], ['2', 'G4', 3, 1, 'Crack'],
        ['1', 'A4', 0, 1, 'er'], ['2', 'F4', 2, 1, 'Jack'], ['2', 'D4', 0, 2, ''],
    ],
    [
        ['1', 'A4', 0, 2, 'I'], ['1', 'A4', 0, 1, "don't"], ['1', 'A4', 0, 1, 'care'],
        ['1', 'B4', 1, 1, 'if'], ['1', 'C5', 2, 1, 'I'], ['1', 'D5', 3, 1, 'ne-ver'],
        ['1', 'B4', 1, 1, 'get'], ['1', 'A4', 0, 1, 'back'], ['2', 'G4', 3, 1, 'Let'],
        ['2', 'E4', 1, 1, 'me'], ['2', 'D4', 0, 1, ''],
    ],
    [
        ['3', 'C4', 3, 1, 'root'], ['1', 'C5', 2, 1, 'root'], ['1', 'A4', 0, 1, 'root'],
        ['2', 'G4', 3, 1, 'for'], ['2', 'E4', 1, 1, 'the'], ['2', 'G4', 3, 1, 'home'],
        ['2', 'D4', 0, 2, 'team'], ['2', 'D4', 0, 1, 'If'],
    ],
    [
        ['3', 'C4', 3, 1, 'they'], ['3', 'C4', 3, 1, "don't"], ['2', 'D4', 0, 1, 'win'],
        ['2', 'E4', 1, 1, "it's"], ['2', 'F4', 2, 1, 'a'], ['2', 'F4', 2, 2, 'shame'],
        ['2', 'F4', 2, 1, 'For'], ['2', 'E4', 1, 1, "it's"],
    ],
    [
        ['2', 'D4', 0, 1, 'one'], ['2', 'D4', 0, 1, 'two'], ['3', 'C4', 3, 1, 'three'],
        ['2', 'E4', 1, 1, 'strikes'], ['2', 'F4', 2, 1, "you're"], ['2', 'G4', 3, 1, 'out'],
        ['2', 'E4', 1, 1, 'in'], ['2', 'D4', 0, 1, 'the'],
    ],
    [
        ['2', 'D4', 0, 2, 'old'], ['2', 'G4', 3, 2, 'ball'], ['3', 'C4', 3, 3, 'game'],
        ['2', 'D4', 0, 2, ''], ['3', 'G3', 0, 2, ''],
    ],
];

const buildSections = (patterns) => {
    const notes = [];
    let id = 1;
    let beat = 0;
    const starts = [];
    for (const pattern of patterns) {
        starts.push(id);
        for (const item of pattern) {
            const [string, pitch, finger, durationBeats = 1, lyric = ''] = item;
            notes.push(makeNote(id++, string, pitch, finger, beat, durationBeats, lyric));
            beat += durationBeats;
        }
    }
    return { notes, starts };
};

const TAKE_ME_OUT_NOTES = [
    // MIDI notes 62 (D4) and 60 (C4) begin together at tick zero.
    { id: 1, string: '2', pitch: 'D4', finger: 0, startTime: 0, duration: 102.5 },
    { id: 2, string: '3', pitch: 'C4', finger: 3, startTime: 0, duration: 697.5 },
];
const TAKE_ME_OUT_SECTIONS = [
    { id: 'midi-notes', title: 'MIDI Notes', startNote: 1 },
];

// Treble-clef melody transcribed from the user-provided My Girl score image.
// Rests preserve the printed spacing; bass-clef notes, chords, and lyrics are omitted.
const MY_GIRL_PITCH_MAP = {
    C4: ['3', 3], D4: ['2', 0], E4: ['2', 1], F4: ['2', 2], G4: ['2', 3],
    A4: ['1', 0], B4: ['1', 1], C5: ['1', 2], D5: ['1', 3],
    E5: ['0', 0], F5: ['0', 1], G5: ['0', 2], A5: ['0', 3],
};

const MY_GIRL_SYSTEMS = [
    [
        // Pickup, then the opening refrain as printed on the supplied score.
        ['B4', 0.5, "I've"], ['A4', 0.5, 'got'], ['B4', 1, 'sun-', 'so'], ['G4', 3, 'shine', 'much hon-'], [null, 1],
        ['G4', 0.5, 'on', 'ey, the'], ['A4', 0.5, 'a', 'bees'], ['G4', 1, 'cloud-', 'en-'], ['E4', 1, 'y', 'vy'], ['D4', 4, 'day.', 'me.'],
    ],
    [
        ['G4', 0.5, 'When', "I've"], ['A4', 0.5, "it's", 'got'], ['B4', 1, 'cold', 'a'], ['G4', 1, 'out-', 'sweet-'], ['G4', 2, 'side,', 'er'], [null, 1],
        ['A4', 1, 'I', 'than'], ['G4', 1, 'got', 'the'], ['E4', 1, 'the', 'birds __'], ['G4', 1, 'month', 'in'], ['E4', 1, 'of', 'the'],
    ],
    [
        // Pitches follow the printed notehead positions on the staff.
        ['D4', 4, 'May.', 'tree.'], [null, 2], ['B4', 2, 'Well,'], [null, 1], ['D4', 1, 'I'], ['E4', 1, 'guess'],
        ['G4', 2, 'you'], ['A4', 2, 'say,'],
    ],
    [
        ['D4', 1, 'what'], ['D4', 1, 'can'], ['E4', 1, 'make'], ['E4', 1, 'me'], ['G4', 1, 'feel'], ['G4', 1, 'this'],
        ['A4', 2, 'way?'], [null, 1], ['C5', 1, 'My'], ['A4', 1, 'girl,'], ['F4', 0.5, '(my'], ['G4', 0.5, 'girl,'],
        ['A4', 0.5], ['G4', 0.5], ['B4', 1], ['A4', 1],
    ],
    [
        ['C5', 0.5, 'my'], ['B4', 0.5, 'girl,'], [null, 1], ['D4', 0.5, 'talk-'], ['E4', 0.5, 'ing'],
        ['G4', 1, "'bout"], ['G4', 1, 'my'], ['A4', 1, '__'], ['G4', 1, 'girl,'], ['E4', 0.5, '__'], ['G4', 0.5, '(My'],
        ['B4', 1, 'girl.)'], ['A4', 1], [null, 1], ['B4', 0.5, "I've"], ['A4', 0.5, 'got'], ['A4', 2],
    ],
];

const buildMyGirl = () => {
    const notes = [];
    const sections = [];
    let beat = 0;
    let id = 1;

    const addPhrase = (items, title, verse = 1) => {
        sections.push({ id: `my-girl-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`, title, startNote: id });
        items.forEach(([pitch, durationBeats, lyric = '', lyric2 = '']) => {
            if (pitch) {
                const [string, finger] = MY_GIRL_PITCH_MAP[pitch];
                const activeLyric = verse === 2 ? lyric2 : lyric;
                notes.push({ ...makeNote(id++, string, pitch, finger, beat, durationBeats, activeLyric) });
            }
            beat += durationBeats;
        });
    };

    const [openingAndVerse, verseTwoLine, verseEndAndChorus, chorusLineTwo, chorusLineThree] = MY_GIRL_SYSTEMS;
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
        [['Am7', 'A4'], ['D7', 'D4']],
        [['Abm7', 'Ab4']],
        [['Db7', 'Db4']],
        [['Gbmaj7/Bb', 'Gb4']],
        [['Am7', 'A4'], ['D7', 'D4']],
        [['Abm7', 'Ab4']],
        [['Db7', 'Db4']],
    ],
    C: [
        [['Gbmaj7/Bb', 'Gb4']],
        [['Am7', 'A4'], ['D7', 'D4']],
        [['Abm7', 'Ab4']],
        [['Db7', 'Db4']],
        [['Bbm7', 'Bb4'], ['Am7', 'A4']],
        [['Abm7', 'Ab4'], ['Db7', 'Db4']],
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
            ...makeNote(id, fields.string, fields.pitch, fields.finger, beat, durationBeats, fields.lyric),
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
    pushNote({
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
    }, 1);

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
                pushNote({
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
                }, beatsEach);
            }
            bar += 1;
        }
    }

    return { notes, sections };
};

const FOUR = buildFour();

const SONGS = [
    {
        id: 'passacaglia', instrument: 'viotin', title: 'Passacaglia (Handel) — Full Song', shortTitle: 'Passacaglia', composer: 'G. F. Handel', key: 'G minor', defaultTempo: 72,
        description: 'First-position tutorial with theme, variations, and reprise.', timeSignature: '3/4', techniques: ['first position', 'string crossing', 'arpeggios', 'scale runs'],
        sections: [{ id: 'theme', title: 'Theme', startNote: 1 }, { id: 'variation-1', title: 'Variation I', startNote: 9 }, { id: 'variation-2', title: 'Variation II', startNote: 17 }, { id: 'reprise', title: 'Theme reprise', startNote: 25 }],
        notes: buildMelody([['3', 'G3', 0, 1], ['2', 'F4', 2, 1], ['2', 'Eb4', 1, 1], ['2', 'D4', 0, 1], ['3', 'C4', 3, 1], ['3', 'Bb3', 2, 1], ['3', 'A3', 1, 1], ['2', 'D4', 0, 1]], 4),
    },
    {
        id: 'take-me-out', instrument: 'viotin', title: 'Take Me Out to the Ball Game', shortTitle: 'Take Me Out', composer: 'Jack Norworth / Albert Von Tilzer', key: 'C major', defaultTempo: 100,
        description: 'Two simultaneous notes transcribed from the supplied MIDI file.', timeSignature: '4/4', techniques: ['first position'], sections: TAKE_ME_OUT_SECTIONS, notes: TAKE_ME_OUT_NOTES,
    },
    {
        id: 'my-girl', instrument: 'viotin', title: 'My Girl', shortTitle: 'My Girl', composer: 'William “Smokey” Robinson / Ronald White', key: 'G major', defaultTempo: 96,
        description: 'Two verses followed by the chorus, transcribed from the supplied score.', timeSignature: '4/4', techniques: ['melody', 'first position'], sections: MY_GIRL.sections, notes: MY_GIRL.notes,
    },
    {
        id: 'four', instrument: 'viotin', title: 'Four (Miles Davis)', shortTitle: 'Four', composer: 'Miles Davis', key: 'Gb major', defaultTempo: 176,
        description: 'DRAFT — personal gig practice, not a published lesson. Concert-pitch violin, Gb major, medium/up swing, 32-bar ABAC (A = bars 1-8, B = 9-16, A = 17-24, C = 25-32). Melody is TODO: enter the head yourself. Notes on the staff are root guide tones, not the melody. Pickup starts on Db.',
        timeSignature: '4/4', techniques: ['swing', 'guide tones', 'concert pitch', 'first position', 'draft'], sections: FOUR.sections, notes: FOUR.notes,
    },
    takeFiveSong,
    {
        id: 'robotiar-blues-lick', instrument: 'guitar', title: 'Robotiar Blues Lick', shortTitle: 'Blues Lick', composer: 'Wiz Hank', key: 'E minor pentatonic', defaultTempo: 100,
        description: 'A four-note electric-guitar exercise for LED fret guidance.', timeSignature: '4/4', techniques: ['alternate picking', 'fret accuracy', 'timing'], sections: [{ id: 'lick', title: 'Low E lick', startNote: 1 }],
        notes: [{ id: 1, string: 6, fret: 0, pitch: 'E2', finger: 0, startTime: 1200, duration: 500 }, { id: 2, string: 6, fret: 3, pitch: 'G2', finger: 3, startTime: 1700, duration: 250 }, { id: 3, string: 6, fret: 5, pitch: 'A2', finger: 4, startTime: 1950, duration: 250 }, { id: 4, string: 5, fret: 0, pitch: 'A2', finger: 0, startTime: 2200, duration: 1000 }],
        audio: { playStyle: 'clean', backingTrack: 'blues_shuffle', noteDurationsMs: [500, 250, 250, 1000] },
    },
    {
        id: 'river-of-dreams', instrument: 'guitar', title: 'River of Dreams — Practice Arrangement', shortTitle: 'River of Dreams', composer: 'Wiz Hank arrangement', key: 'E minor', defaultTempo: 92,
        description: 'An original electric-guitar practice arrangement with a steady repeating groove.', timeSignature: '4/4', techniques: ['steady eighth notes', 'fret accuracy', 'muted strumming', 'groove timing'], sections: [{ id: 'intro-groove', title: 'Intro groove', startNote: 1 }, { id: 'verse-pattern', title: 'Verse pattern', startNote: 9 }, { id: 'chorus-lift', title: 'Chorus lift', startNote: 17 }],
        notes: [{ id: 1, string: 6, fret: 0, pitch: 'E2', finger: 0, startTime: 1200, duration: 400 }, { id: 2, string: 5, fret: 2, pitch: 'B2', finger: 2, startTime: 1600, duration: 400 }, { id: 3, string: 4, fret: 2, pitch: 'E3', finger: 1, startTime: 2000, duration: 400 }, { id: 4, string: 5, fret: 2, pitch: 'B2', finger: 2, startTime: 2400, duration: 400 }],
        audio: { playStyle: 'clean', backingTrack: 'ambient_pop', noteDurationsMs: [400, 400, 400, 400] },
    },
];

function listSongs(instrument) { return SONGS.filter((song) => !instrument || song.instrument === instrument).map(({ notes, ...song }) => ({ ...song, noteCount: notes.length })); }
function getSong(id) { return SONGS.find((song) => song.id === id); }
function findSong(query, instrument) { const normalized = query.toLowerCase().trim(); return SONGS.find((song) => (!instrument || song.instrument === instrument) && (song.id === normalized || song.title.toLowerCase().includes(normalized) || song.shortTitle.toLowerCase().includes(normalized))); }

module.exports = { listSongs, getSong, findSong };
