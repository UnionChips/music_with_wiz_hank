/**
 * Someone to Watch Over Me — George Gershwin / Ira Gershwin (1926).
 * Public domain in the United States as of 1 January 2022.
 *
 * Melody and lyrics only, from Stum's Eb-major cut-time lead sheet
 * (verse, then refrain sections A, B, and C). Chord symbols on that
 * sheet are not stored. The same melody is in the Wikifonia MusicXML
 * with lyrics attached to each note.
 *
 * Cut time: the half note is the beat at 66. A written quarter is half
 * a beat. "I" in "I hope" is Eb5, high 3 on A.
 *
 * Every note sits in first position on G3 D4 A4 E5. Lowest is Eb4,
 * highest is F5.
 */

const Q = 833;
const LEAD_IN = 1200;

const FINGER = {
    A4: ['1', 0],
    Ab4: ['2', 3.5],
    B4: ['1', 1],
    Bb4: ['1', 0.5],
    C5: ['1', 2],
    D5: ['1', 3],
    Eb4: ['2', 0.5],
    Eb5: ['1', 3.5],
    F4: ['2', 1.5],
    F5: ['0', 0.5],
    G4: ['2', 3],
};

// [pitch, written quarters, lyric, lyric2]
const BARS = [
    [['C5', 0.5, 'There\'s', 'Look-'], ['Bb4', 0.5, 'a', 'ing'], ['C5', 0.5, 'say-', 'ev-'], ['Bb4', 0.5, 'ing', '\'ry-'], ['G4', 1, 'old', 'where,'], ['C5', 0.5, 'Says', 'Have-'], ['Bb4', 0.5, 'that', 'n\'t']],
    [['C5', 0.5, 'love', 'found'], ['Bb4', 0.5, 'is', 'him'], ['G4', 3, 'blind,', 'yet.']],
    [['C5', 0.5, 'Still', 'He\'s'], ['Bb4', 0.5, 'we\'re', 'the'], ['C5', 0.5, 'of-', 'big'], ['Bb4', 0.5, 'ten', 'af-'], ['G4', 1, 'told,', 'fair'], ['D5', 0.5, 'Seek', 'I'], ['C5', 0.5, 'and', 'can-']],
    [['D5', 0.5, 'ye', 'not'], ['C5', 0.5, 'shall', 'for-'], ['A4', 3, 'find.', 'get.']],
    [['Ab4', 1, 'So', 'On-'], ['Bb4', 1, 'I\'m', 'ly'], ['C5', 1, 'going', 'man'], ['Eb5', 1, 'to', 'I']],
    [['F5', 0.5, 'seek', 'ev-'], ['Eb5', 0.5, 'A', 'er'], ['C5', 0.5, 'cer-', 'Think'], ['Ab4', 0.5, 'tain', 'of'], ['G4', 1, 'lad', 'with'], ['G4', 1, 'I\'ve', 're-']],
    [['Eb4', 3, 'had', ''], ['C5', 1, 'in', '']],
    [['Bb4', 4, 'mind.', '']],
    [['Eb4', 3, 'gret.', ''], ['rest', 1, '', '']],
    [['rest', 4, '', '']],
    [['D5', 2, 'I\'d', ''], ['D5', 1.5, 'like', ''], ['Bb4', 0.5, 'to', '']],
    [['C5', 1, 'add', ''], ['C5', 0.5, 'his', ''], ['D5', 0.5, 'in-', ''], ['C5', 0.5, 'i-', ''], ['Bb4', 0.5, 'tial', ''], ['G4', 0.5, 'to', ''], ['A4', 0.5, 'my', '']],
    [['Bb4', 1, 'mon-', ''], ['G4', 1, 'o-', ''], ['G4', 2, 'gram.', '']],
    [['rest', 4, '', '']],
    [['F5', 2, 'Tell', ''], ['F5', 2, 'me,', '']],
    [['Eb5', 1, 'where', ''], ['Eb5', 0.5, 'is', ''], ['F5', 0.5, 'the', ''], ['Eb5', 0.5, 'shep-', ''], ['D5', 0.5, 'herd', ''], ['C5', 1, 'for', '']],
    [['Bb4', 2, 'this', ''], ['Bb4', 2, 'lost', '']],
    [['Bb4', 4, 'lamb.', '']],
    [['rest', 1, '', ''], ['Eb4', 0.5, 'There\'s', ''], ['F4', 0.5, 'a', ''], ['G4', 0.5, 'some-', ''], ['Bb4', 0.5, 'bod-', ''], ['C5', 0.5, 'y', ''], ['Eb5', 0.5, 'I\'m', '']],
    [['F5', 0.5, 'long-', ''], ['F5', 1, 'ing', ''], ['Eb5', 0.5, 'to', ''], ['D5', 2, 'see.', '']],
    [['Eb5', 0.5, 'I', ''], ['Eb5', 1, 'hope', ''], ['D5', 0.5, 'that', ''], ['C5', 2, 'he', '']],
    [['D5', 0.5, 'Turns', ''], ['D5', 1, 'out', ''], ['C5', 0.5, 'to', ''], ['Bb4', 2, 'be', '']],
    [['rest', 1, '', ''], ['C5', 1, 'Some-', ''], ['Bb4', 1, 'one', ''], ['Ab4', 1, 'who\'ll', '']],
    [['Eb5', 2, 'watch', ''], ['Eb4', 0.5, 'o-', ''], ['F4', 1.5, 'ver', '']],
    [['G4', 4, 'me.', '']],
    [['G4', 2, '', ''], ['F4', 2, '', '']],
    [['rest', 1, '', ''], ['Eb4', 0.5, 'I\'m', ''], ['F4', 0.5, 'a', ''], ['G4', 0.5, 'lit-', ''], ['Bb4', 0.5, 'tle', ''], ['C5', 0.5, 'lamb', ''], ['Eb5', 0.5, 'who\'s', '']],
    [['F5', 0.5, 'lost', ''], ['F5', 1, 'in', ''], ['Eb5', 0.5, 'the', ''], ['D5', 2, 'wood.', '']],
    [['Eb5', 0.5, 'I', ''], ['Eb5', 1, 'know', ''], ['D5', 0.5, 'I', ''], ['C5', 2, 'could', '']],
    [['D5', 0.5, 'Al-', ''], ['D5', 1, 'ways', ''], ['C5', 0.5, 'be', ''], ['Bb4', 2, 'good', '']],
    [['rest', 1, '', ''], ['C5', 1, 'To', ''], ['Bb4', 1, 'one', ''], ['Ab4', 1, 'who\'ll', '']],
    [['Eb5', 2, 'watch', ''], ['Eb4', 0.5, 'o-', ''], ['F4', 1.5, 'ver', '']],
    [['Eb4', 4, 'me.', '']],
    [['Eb4', 1, '', ''], ['F4', 1, 'Al-', ''], ['G4', 1, 'though', ''], ['Bb4', 1, 'he', '']],
    [['D5', 1, 'may', ''], ['Eb5', 1, 'not', ''], ['D5', 1, 'be', ''], ['Eb5', 1, 'the', '']],
    [['F5', 1, 'man', ''], ['Eb5', 2, 'some', ''], ['D5', 1, 'girls', '']],
    [['F5', 1, 'think', ''], ['Eb5', 2, 'of', ''], ['D5', 1, 'as', '']],
    [['F5', 1, 'hand-', ''], ['Eb5', 2, 'some,', ''], ['C5', 1, 'To', '']],
    [['Eb5', 1, 'my', ''], ['D5', 1, 'heart', ''], ['D5', 1, '', ''], ['C5', 1, 'he', '']],
    [['Eb5', 1, 'car-', ''], ['D5', 2, 'ries', ''], ['B4', 1, 'the', '']],
    [['G4', 4, 'key.', '']],
    [['G4', 2, '', ''], ['F4', 2, '', '']],
    [['rest', 1, '', ''], ['Eb4', 0.5, 'Won\'t', ''], ['F4', 0.5, 'you', ''], ['G4', 0.5, 'tell', ''], ['Bb4', 0.5, 'him', ''], ['C5', 0.5, 'please', ''], ['Eb5', 0.5, 'to', '']],
    [['F5', 0.5, 'put', ''], ['F5', 1, 'on', ''], ['Eb5', 0.5, 'some', ''], ['D5', 2, 'speed,', '']],
    [['Eb5', 0.5, 'Fol-', ''], ['Eb5', 1, 'low', ''], ['D5', 0.5, 'my', ''], ['C5', 2, 'lead,', '']],
    [['D5', 0.5, 'Oh,', ''], ['D5', 1, 'how', ''], ['C5', 0.5, 'I', ''], ['Bb4', 2, 'need', '']],
    [['rest', 1, '', ''], ['C5', 1, 'Some-', ''], ['Bb4', 1, 'one', ''], ['Ab4', 1, 'to', '']],
    [['Eb5', 2, 'watch', ''], ['Eb4', 0.5, 'o-', ''], ['F4', 1.5, 'ver', '']],
    [['Eb4', 4, 'me.', '']],
    [['Eb4', 2, '', ''], ['rest', 2, '', '']]
];

function buildSomeoneToWatchOverMe() {
    const notes = [];
    const sections = [];
    let id = 1;
    let beat = 0;

    const sectionAt = [
        [1, 'verse', 'Verse', "Verse — There's a saying old", [1, 18]],
        [19, 'a', 'A', "A — There's a somebody", [19, 26]],
        [27, 'a-repeat', 'A', "A — I'm a little lamb", [27, 33]],
        [34, 'bridge', 'B', 'B — Although he may', [34, 42]],
        [43, 'c', 'C', "C — Won't you tell him", [43, 50]],
    ];

    BARS.forEach((events, index) => {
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
        let sum = 0;
        events.forEach(([pitch, writtenQuarters, lyric, lyric2]) => {
            sum += writtenQuarters;
            const beats = writtenQuarters / 2;
            const isRest = pitch === 'rest';
            const fingering = isRest ? ['1', 0] : FINGER[pitch];
            if (!fingering) throw new Error(`Missing fingering for ${pitch}`);
            const [string, finger] = fingering;
            const startTime = Math.round(LEAD_IN + beat * Q);
            beat += beats;
            const endTime = Math.round(LEAD_IN + beat * Q);
            const note = {
                id: id++,
                string,
                pitch: isRest ? 'rest' : pitch,
                finger,
                startTime,
                duration: endTime - startTime,
                lyric: lyric || '',
                bar,
                role: isRest ? 'rest' : 'melody',
            };
            if (lyric2) note.lyric2 = lyric2;
            notes.push(note);
        });
        if (Math.abs(sum - 4) > 1e-6) {
            throw new Error(`Bar ${bar} sums to ${sum} written quarters, not 4`);
        }
    });

    const last = notes[notes.length - 1];
    const refrain = notes.find((note) => note.pitch === 'Eb4' && note.lyric === "There's");
    const hookEnd = notes.find((note) => note.bar === refrain.bar && note.lyric === "I'm");
    const firstPhraseEnd = notes.filter((note) => note.bar <= 26).at(-1);

    return {
        id: 'someone-to-watch-over-me',
        instrument: 'viotin',
        title: 'Someone to Watch Over Me',
        shortTitle: 'Watch Over Me',
        composer: 'George Gershwin / Ira Gershwin',
        key: 'Eb major',
        defaultTempo: 40,
        description:
            'Public-domain verse and refrain from Stum\'s Eb lead sheet, cut time, half note at 66. Melody and lyrics only. "I" in "I hope" is Eb5.',
        timeSignature: '2/2',
        techniques: ['first position', 'string crossing', 'half finger', 'slow ballad'],
        chartSummary: 'Eb major · cut time · half note = 66 · verse and refrain · melody and lyrics',
        chartBlurb:
            'Melody and lyrics from the lead sheet. No chord symbols.',
        sections,
        notes,
        lesson: {
            slowTempo: 28,
            balladTempo: 66,
            steps: [
                {
                    id: 'hook',
                    title: '1. There\'s a somebody, slowly',
                    startNote: refrain.id,
                    endNote: hookEnd.id,
                    tempo: 48,
                },
                {
                    id: 'phrase',
                    title: '2. First A (bars 1-8)',
                    hint: 'A is the first section of the refrain.',
                    startNote: refrain.id,
                    endNote: firstPhraseEnd.id,
                    tempo: 56,
                },
                {
                    id: 'refrain',
                    title: '3. Verse and refrain',
                    startNote: 1,
                    endNote: last.id,
                    tempo: 66,
                },
            ],
        },
        tutorial: {
            sectionTitle: 'Melody from the lead sheet',
            level: 'Eb major · cut time · half note = 66',
            hankNotes: {
                title: "Hank's notes",
                why: 'A forefinger pinky multi-string classic!',
            },
            steps: [
                'Count the half note. The refrain starts after a quarter rest: There\'s (Eb), a (F), some- (G), bod- (Bb), y (C), I\'m (Eb). Eb and F are on D, G is 3 on D, Bb is low 1 on A, C is 2 on A, the last Eb is high 3 on A.',
                '"I" in "I hope that he" is Eb5, high 3 on A, and "hope" stays on that Eb. The first "me" is G, 3 on D. The later "me" resolves to Eb, low 1 on D.',
                'The verse is the section before the refrain, with a second line of words under the same notes. Nothing in this melody sits outside the Viotin: Eb4 up to F5.',
            ],
            attribution:
                'Music by George Gershwin, lyrics by Ira Gershwin, from Oh, Kay! Melody and lyrics from the Eb lead sheet Stum supplied.',
            sourceUrl: 'https://imslp.org/wiki/Someone_to_Watch_Over_Me_(Gershwin,_George)',
            sourcePageUrl:
                'https://commons.wikimedia.org/wiki/File:Someone_to_watch_over_me_(1926)_sheet_music.pdf',
            license: 'Public domain in the United States (published 1926)',
            licenseUrl: 'https://imslp.org/wiki/Someone_to_Watch_Over_Me_(Gershwin,_George)',
            changes:
                'Verse and refrain melody with both lyric lines. No chord symbols. Fingered in first position. The half note is the lesson beat.',
        },
    };
}

module.exports = {
    FINGER,
    someoneToWatchOverMe: buildSomeoneToWatchOverMe(),
};
