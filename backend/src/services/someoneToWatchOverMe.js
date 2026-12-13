/**
 * Someone to Watch Over Me — George Gershwin / Ira Gershwin (1926).
 * Public domain in the United States as of 1 January 2022.
 *
 * Vocal line of the refrain, read from the first edition:
 * New York: Harms Inc., 1926, plate 7851-5.
 * Scan: IMSLP #841835 (Cypressdome, 2023), also
 * https://commons.wikimedia.org/wiki/File:Someone_to_watch_over_me_(1926)_sheet_music.pdf
 *
 * Refrain melody from two ABC lead sheets that agree in Eb (the second is
 * transposed up a minor third from C):
 * - Wikifonia, George and Ira Gershwin. The file is cut time, then 4/4
 *   from the refrain, with the same note values.
 *   https://github.com/oriolcolomefont/The-Sound-of-AI-workshop/blob/138a0d35ab47782acc1da8abce4ad83057904961/wikifonia-dataset/original-abc/GeorgeGershwinIraGershwinSomeoneToWatchOverMe.abc
 * - John Chambers, M:C| (cut time), K:C, transposed to Eb.
 *   https://github.com/SBurrell23/Sheets/blob/d2d881cb1987ed846d19c5688d8fa64d01c2f8b2/sources/someone-to-watch-over-me/abcnotation-lian-mit-edu-jc-music-abc-song-someone-to-watch-over-me-0000.abc
 * The half note is the beat at 66. A written quarter is half a beat.
 * Where the two files disagree, the Wikifonia pitch is used and the
 * Chambers pitch is named in the comments.
 *
 * Fingerings stay in first position on G3 D4 A4 E5. The 1926 page has a
 * piano part and no chord symbols. The symbols below are a practice frame
 * lined up with those bars, not a claim about printed chord names.
 */

const Q = 833;
const LEAD_IN = 1200;

const FINGER = {
    Bb3: ['3', 1.5],
    C4: ['3', 3],
    D4: ['2', 0],
    Eb4: ['2', 0.5],
    F4: ['2', 1.5],
    G4: ['2', 3],
    Ab4: ['2', 3.5],
    B4: ['1', 1],
    Bb4: ['1', 0.5],
    C5: ['1', 2],
    D5: ['1', 3],
    Eb5: ['1', 3.5],
    F5: ['0', 0.5],
};

// Each bar is [chord, [pitch, writtenQuarters, lyric], ...].
// The builder stores beats as half notes (written quarters / 2).
const BARS = [
    // Quarter-lengths. Both lead sheets agree except where a comment says so.
    // A — "There's a somebody I'm longing to see"
    ['Eb', ['rest', 1, ''], ['Eb4', 0.5, "There's"], ['F4', 0.5, 'a'], ['G4', 0.5, 'some-'], ['Bb4', 0.5, 'bod-'], ['C5', 0.5, 'y'], ['Eb5', 0.5, "I'm"]],
    // "see" is D. Chambers has C.
    ['Eb', ['F5', 0.5, 'long-'], ['F5', 1, 'ing'], ['Eb5', 0.5, 'to'], ['D5', 2, 'see.']],
    ['Ab', ['Eb5', 0.5, 'I'], ['Eb5', 1, 'hope'], ['D5', 0.5, 'that'], ['C5', 2, 'he']],
    ['Bb7', ['D5', 0.5, 'Turns'], ['D5', 1, 'out'], ['C5', 0.5, 'to'], ['Bb4', 2, 'be']],
    ['Eb', ['rest', 1, ''], ['C5', 1, 'Some-'], ['Bb4', 1, 'one'], ['Ab4', 1, "who'll"]],
    // "ver" is a dotted quarter. Chambers splits it into two quarters.
    ['Fm', ['Eb5', 2, 'watch'], ['Eb4', 0.5, 'o-'], ['F4', 1.5, 'ver']],
    // First "me" is G, held a whole bar, then G and F.
    ['Bb7', ['G4', 4, 'me.']],
    ['Eb', ['G4', 2, ''], ['F4', 2, '']],

    // A — "I'm a little lamb who's lost in the wood"
    ['Eb', ['rest', 1, ''], ['Eb4', 0.5, "I'm"], ['F4', 0.5, 'a'], ['G4', 0.5, 'lit-'], ['Bb4', 0.5, 'tle'], ['C5', 0.5, 'lamb'], ['Eb5', 0.5, "who's"]],
    // "wood" is D. Chambers has C.
    ['Eb', ['F5', 0.5, 'lost'], ['F5', 1, 'in'], ['Eb5', 0.5, 'the'], ['D5', 2, 'wood.']],
    ['Ab', ['Eb5', 0.5, 'I'], ['Eb5', 1, 'know'], ['D5', 0.5, 'I'], ['C5', 2, 'could']],
    ['Eb', ['D5', 0.5, 'Al-'], ['D5', 1, 'ways'], ['C5', 0.5, 'be'], ['Bb4', 2, 'good']],
    ['Eb', ['rest', 1, ''], ['C5', 1, 'To'], ['Bb4', 1, 'one'], ['Ab4', 1, "who'll"]],
    ['Fm', ['Eb5', 2, 'watch'], ['Eb4', 0.5, 'o-'], ['F4', 1.5, 'ver']],
    // Second "me" resolves to Eb.
    ['Bb7', ['Eb4', 4, 'me.']],
    ['Eb', ['Eb4', 1, ''], ['F4', 1, 'Al-'], ['G4', 1, 'though'], ['Bb4', 1, 'he']],

    // B — "may not be the man some girls think of as handsome"
    ['Ab', ['D5', 1, 'may'], ['Eb5', 1, 'not'], ['D5', 1, 'be'], ['Eb5', 1, 'the']],
    ['Ab', ['F5', 1, 'man'], ['Eb5', 2, 'some'], ['D5', 1, 'girls']],
    ['Eb', ['F5', 1, 'think'], ['Eb5', 2, 'of'], ['D5', 1, 'as']],
    ['Eb', ['F5', 1, 'hand-'], ['Eb5', 2, 'some,'], ['C5', 1, 'To']],
    ['D7', ['Eb5', 1, 'my'], ['D5', 2, 'heart'], ['C5', 1, 'he']],
    ['G7', ['Eb5', 1, 'car-'], ['D5', 2, 'ries'], ['B4', 1, 'the']],
    ['C7', ['G4', 4, 'key.']],
    ['F7', ['G4', 2, ''], ['F4', 2, '']],

    // A — "Won't you tell him please to put on some speed"
    ['Eb', ['rest', 1, ''], ['Eb4', 0.5, "Won't"], ['F4', 0.5, 'you'], ['G4', 0.5, 'tell'], ['Bb4', 0.5, 'him'], ['C5', 0.5, 'please'], ['Eb5', 0.5, 'to']],
    ['Eb', ['F5', 0.5, 'put'], ['F5', 1, 'on'], ['Eb5', 0.5, 'some'], ['D5', 2, 'speed,']],
    ['Ab', ['Eb5', 0.5, 'Fol-'], ['Eb5', 1, 'low'], ['D5', 0.5, 'my'], ['C5', 2, 'lead,']],
    ['Eb', ['D5', 0.5, 'Oh,'], ['D5', 1, 'how'], ['C5', 0.5, 'I'], ['Bb4', 2, 'need']],
    ['Eb', ['rest', 1, ''], ['C5', 1, 'Some-'], ['Bb4', 1, 'one'], ['Ab4', 1, 'to']],
    ['Fm', ['Eb5', 2, 'watch'], ['Eb4', 0.5, 'o-'], ['F4', 1.5, 'ver']],
    ['Bb7', ['Eb4', 4, 'me.']],
    ['Eb', ['Eb4', 2, ''], ['rest', 2, '']],
];

function buildSomeoneToWatchOverMe() {
    const notes = [];
    const sections = [];
    let id = 1;
    let beat = 0;

    const sectionAt = [
        [1, 'a', 'A', "A — There's a somebody", [1, 8]],
        [9, 'a-repeat', 'A', "A — I'm a little lamb", [9, 16]],
        [17, 'bridge', 'B', 'B — Although he may', [17, 24]],
        [25, 'last-a', 'A', "A — Won't you tell him", [25, 32]],
    ];

    BARS.forEach((barEvents, index) => {
        const bar = index + 1;
        const planned = sectionAt.find((item) => item[0] === bar);
        if (planned) {
            const [, sectionId, label, title, span] = planned;
            sections.push({
                id: sectionId,
                label,
                title,
                bars: span,
                startNote: id,
                startTime: Math.round(LEAD_IN + beat * Q),
            });
        }
        const [chord, ...events] = barEvents;
        let sum = 0;
        events.forEach(([pitch, writtenQuarters, lyric], eventIndex) => {
            sum += writtenQuarters;
            const beats = writtenQuarters / 2;
            const isRest = pitch === 'rest';
            const fingering = isRest ? ['1', 0] : FINGER[pitch];
            if (!fingering) throw new Error(`Missing fingering for ${pitch}`);
            const [string, finger] = fingering;
            notes.push({
                id: id++,
                string,
                pitch: isRest ? 'rest' : pitch,
                finger,
                startTime: Math.round(LEAD_IN + beat * Q),
                duration: Math.round(beats * Q),
                lyric: lyric || '',
                bar,
                ...(eventIndex === 0 ? { chord } : {}),
                role: isRest ? 'rest' : 'melody',
            });
            beat += beats;
        });
        if (Math.abs(sum - 4) > 1e-6) {
            throw new Error(`Bar ${bar} sums to ${sum} written quarters, not 4`);
        }
    });

    const last = notes[notes.length - 1];
    const firstPhraseEnd = notes.filter((note) => note.bar <= 8).at(-1);
    const hookEnd = notes.find((note) => note.lyric === 'y');

    return {
        id: 'someone-to-watch-over-me',
        instrument: 'viotin',
        title: 'Someone to Watch Over Me',
        shortTitle: 'Watch Over Me',
        composer: 'George Gershwin / Ira Gershwin',
        key: 'Eb major',
        defaultTempo: 66,
        description:
            'Public-domain refrain in Eb, cut time. The half note is the beat at 66. The opening is the eighth-note climb Eb F G Bb C Eb. The first "me" is G; the later ones resolve to Eb.',
        timeSignature: '2/2',
        techniques: [
            'first position',
            'string crossing',
            'half finger',
            'slow ballad',
        ],
        chartSummary:
            'Eb major · cut time · half note = 66 · AABA refrain · 32 bars',
        chartBlurb:
            'Lead sheet of the refrain from the 1926 Harms vocal line. Chord symbols are a practice frame; the print has a piano part and no chord symbols.',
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
                    endNote: hookEnd.id,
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
            sectionTitle: 'Refrain from the 1926 Harms sheet',
            level: 'Beginner ballad · Eb major · cut time · half note = 66',
            steps: [
                'Count the half note. "There\'s a somebody I\'m" is eight even eighths after a quarter rest: Eb F G Bb C Eb. Eb is low 1 on D, F is low 2 on D, G is 3 on D, Bb is low 1 on A, C is 2 on A, the last Eb is high 3 on A.',
                '"I" in "I hope" is Eb5, high 3 on A, and "hope" stays on that Eb. The first "me" is G, 3 on D, held. "good" is a half note, Bb, low 1 on A. The later "me" resolves to Eb.',
                'The bridge keeps the same rhythm: "man some girls" is F, then Eb for a half, then D. "the" before "key" is B natural, 1 on A. Play the refrain at 66 to the half note.',
            ],
            attribution:
                'Music by George Gershwin, lyrics by Ira Gershwin, from Oh, Kay! Vocal line from New York: Harms Inc., 1926, plate 7851-5.',
            sourceUrl:
                'https://imslp.org/wiki/Someone_to_Watch_Over_Me_(Gershwin,_George)',
            sourcePageUrl:
                'https://commons.wikimedia.org/wiki/File:Someone_to_watch_over_me_(1926)_sheet_music.pdf',
            license: 'Public domain in the United States (published 1926)',
            licenseUrl:
                'https://imslp.org/wiki/Someone_to_Watch_Over_Me_(Gershwin,_George)',
            changes:
                'Refrain only, fingered in first position for G3 D4 A4 E5. The half note is the lesson beat. Pitches follow the Wikifonia and John Chambers lead sheets where they agree. Chord symbols are a practice frame.',
        },
    };
}

module.exports = {
    FINGER,
    someoneToWatchOverMe: buildSomeoneToWatchOverMe(),
};
