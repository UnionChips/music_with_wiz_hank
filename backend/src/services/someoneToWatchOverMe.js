/**
 * Someone to Watch Over Me — George Gershwin / Ira Gershwin (1926).
 * Public domain in the United States as of 1 January 2022.
 *
 * Vocal line of the refrain, read from the first edition:
 * New York: Harms Inc., 1926, plate 7851-5.
 * Scan: IMSLP #841835 (Cypressdome, 2023), also
 * https://commons.wikimedia.org/wiki/File:Someone_to_watch_over_me_(1926)_sheet_music.pdf
 *
 * The print is in Eb major and cut time. This lesson keeps that key and
 * counts the written half note as the beat (66 BPM). A bar is two beats.
 * A written quarter is half a beat, so the dotted "some-" feels like the
 * song and the pulse is not twice as slow. There is no pickup before the
 * refrain barline; "There's a" are the two eighths on the downbeat.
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
    Bb4: ['1', 0.5],
    C5: ['1', 2],
    D5: ['1', 3],
    Eb5: ['1', 3.5],
    F5: ['0', 0.5],
};

// Each bar is [chord, [pitch, writtenQuarters, lyric], ...].
// The builder stores beats as half notes (written quarters / 2).
const BARS = [
    // A — "There's a somebody I'm longing to see"
    ['Eb', ['G4', 0.5, "There's"], ['Bb4', 0.5, 'a'], ['C5', 1.5, 'some-'], ['Bb4', 0.5, 'bod-'], ['G4', 1, 'y']],
    ['Eb', ['F4', 1, "I'm"], ['Eb4', 1, 'long-'], ['D4', 1, 'ing'], ['C4', 1, 'to']],
    ['Ab', ['Bb3', 1, 'see.'], ['Eb5', 1, 'I'], ['D5', 1, 'hope'], ['C5', 1, 'that']],
    ['Bb7', ['Ab4', 2, 'he'], ['D5', 1, 'Turns'], ['C5', 1, 'out']],
    ['Eb', ['Bb4', 1, 'to'], ['Ab4', 1, 'be'], ['rest', 1, ''], ['C5', 1, 'Some-']],
    ['Fm', ['Ab4', 1, 'one'], ['F4', 1, "who'll"], ['Eb4', 1, 'watch'], ['D4', 1, 'o-']],
    // First "me" is Eb, the tonic, not G. It fills the rest of the bar.
    ['Bb7', ['Eb4', 0.5, 'ver'], ['Eb4', 3.5, 'me.']],
    ['Eb', ['rest', 4, '']],

    // A — "I'm a little lamb who's lost in the wood"
    ['Eb', ['G4', 0.5, "I'm"], ['Bb4', 0.5, 'a'], ['C5', 1.5, 'lit-'], ['Bb4', 0.5, 'tle'], ['G4', 1, 'lamb']],
    ['Eb', ['F4', 1, "who's"], ['Eb4', 1, 'lost'], ['D4', 1, 'in'], ['C4', 1, 'the']],
    ['Ab', ['Bb3', 1, 'wood.'], ['Eb5', 1, 'I'], ['D5', 1, 'know'], ['C5', 1, 'I']],
    ['Eb', ['Bb4', 1, 'could'], ['C5', 1, 'Al-'], ['C5', 1, 'ways'], ['Bb4', 1, 'be']],
    // "good" is a dotted half; "To" enters on the last quarter.
    ['Eb', ['Bb4', 3, 'good'], ['C5', 1, 'To']],
    ['Fm', ['Ab4', 1, 'one'], ['F4', 1, "who'll"], ['Eb4', 1, 'watch'], ['D4', 1, 'o-']],
    ['Bb7', ['Eb4', 0.5, 'ver'], ['Eb4', 3.5, 'me.']],
    ['Eb', ['Eb4', 2, ''], ['rest', 2, '']],

    // B — "Although he may not be the man..."
    ['Ab', ['Eb5', 1, 'Al-'], ['F5', 1, 'though'], ['D5', 1, 'he'], ['C5', 1, 'may']],
    ['Ab', ['D5', 1, 'not'], ['Eb5', 1, 'be'], ['F5', 1, 'the'], ['Eb5', 1, 'man']],
    ['Eb', ['D5', 1, 'some'], ['F5', 1, 'Girls'], ['Eb5', 1, 'think'], ['D5', 1, 'of']],
    ['Eb', ['D5', 1, 'as'], ['F4', 1, 'hand-'], ['Eb4', 2, 'some.']],
    ['D7', ['F4', 1, 'To'], ['Eb4', 1, 'my'], ['D4', 1, 'heart'], ['C4', 1, 'he']],
    ['G7', ['Eb4', 1, 'car-'], ['D4', 1, 'ries'], ['C4', 1, 'the'], ['Bb4', 1, 'key.']],
    ['C7', ['Bb4', 2, ''], ['rest', 2, '']],
    ['F7', ['rest', 4, '']],

    // A — "Won't you tell him please to put on some speed"
    ['Eb', ['G4', 0.5, "Won't"], ['Bb4', 0.5, 'you'], ['C5', 1.5, 'tell'], ['Bb4', 0.5, 'him'], ['G4', 1, 'please']],
    ['Eb', ['F4', 1, 'to'], ['Eb4', 1, 'put'], ['D4', 1, 'on'], ['C4', 1, 'some']],
    ['Ab', ['Bb3', 1, 'speed,'], ['Eb5', 1, 'Fol-'], ['D5', 1, 'low'], ['C5', 1, 'my']],
    ['Eb', ['Bb4', 1, 'lead,'], ['D5', 1, 'Oh,'], ['C5', 1, 'how'], ['Bb4', 1, 'I']],
    ['Eb', ['Ab4', 1, 'need'], ['rest', 1, ''], ['C5', 1, 'Some-'], ['Ab4', 1, 'one']],
    ['Fm', ['F4', 1, 'to'], ['Eb4', 1, 'watch'], ['D4', 1.5, 'o-'], ['Eb4', 0.5, 'ver']],
    ['Bb7', ['Eb4', 2, 'me.'], ['rest', 0.5, ''], ['rest', 1.5, '']],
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
            'Public-domain refrain from the 1926 Harms edition (plate 7851-5), Eb major, cut time. The half note is the beat at 66 BPM. First position. The first "me" is Eb.',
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
                'Count the half note. "There\'s a" are two eighths, then the dotted "some-" — that long-short is one beat plus a bit, not two slow quarters. G is 3 on D, Bb is low 1 on A, C is 2 on A.',
                '"I" in "I hope that he" is Eb5, high 3 on A. The first "me" is Eb, low 1 on D, not G. "good" is a dotted half, and "To" comes in on the last quarter of that bar.',
                'Play the refrain at 66 to the half note. The bridge reaches F on the E string, low 1. The last "me" resolves to Eb, low 1 on D.',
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
                'Refrain only, fingered in first position for G3 D4 A4 E5. The half note is the lesson beat. The first "me" is Eb and "good" is a dotted half. Chord symbols are a practice frame, not printed in the 1926 edition.',
        },
    };
}

module.exports = {
    FINGER,
    someoneToWatchOverMe: buildSomeoneToWatchOverMe(),
};
