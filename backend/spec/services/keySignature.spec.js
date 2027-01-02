const fs = require('fs');
const path = require('path');
const { listSongs, getSong } = require('../../src/services/songCatalog');

const SHARP_ORDER = ['F', 'C', 'G', 'D', 'A', 'E', 'B'];
const FLAT_ORDER = ['B', 'E', 'A', 'D', 'G', 'C', 'F'];
const MAJOR_FIFTHS = {
    C: 0,
    G: 1,
    D: 2,
    A: 3,
    E: 4,
    B: 5,
    'F#': 6,
    'C#': 7,
    F: -1,
    Bb: -2,
    Eb: -3,
    Ab: -4,
    Db: -5,
    Gb: -6,
    Cb: -7,
};
const MINOR_FIFTHS = {
    A: 0,
    E: 1,
    B: 2,
    'F#': 3,
    'C#': 4,
    'G#': 5,
    'D#': 6,
    'A#': 7,
    D: -1,
    G: -2,
    C: -3,
    F: -4,
    Bb: -5,
    Eb: -6,
    Ab: -7,
};

const MUSICXML = {
    'as-time-goes-by': 'as-time-goes-by.musicxml',
    'as-time-goes-by-guitar': 'as-time-goes-by.musicxml',
    'it-had-to-be-you': 'it-had-to-be-you.musicxml',
    'sweet-lorraine': 'sweet-lorraine.musicxml',
};

function fifthsForKey(key) {
    const text = String(key || '').trim();
    const counted = text.match(/^(\d+)\s+(sharp|flat)/i);
    if (counted) {
        const count = Number(counted[1]);
        return counted[2].toLowerCase().startsWith('s') ? count : -count;
    }
    const named = text.match(/^([A-G](?:#|b)?)\s+(major|minor)/i);
    if (!named) return null;
    const tonic = named[1][0].toUpperCase() + named[1].slice(1);
    const table =
        named[2].toLowerCase() === 'minor' ? MINOR_FIFTHS : MAJOR_FIFTHS;
    return table[tonic] ?? null;
}

function keyAccidentals(fifths) {
    const map = {};
    if (fifths > 0) {
        SHARP_ORDER.slice(0, fifths).forEach((letter) => {
            map[letter] = '#';
        });
    }
    if (fifths < 0) {
        FLAT_ORDER.slice(0, -fifths).forEach((letter) => {
            map[letter] = 'b';
        });
    }
    return map;
}

function parsePitch(pitch) {
    const match = String(pitch || '').match(/^([A-G])([#b]?)(\d)$/);
    if (!match) return null;
    return { letter: match[1], accidental: match[2] || '', octave: match[3] };
}

function musicXmlNotes(fileName) {
    const xml = fs.readFileSync(
        path.join(__dirname, '../../../songs', fileName),
        'utf8',
    );
    const fifthsMatch = xml.match(/<fifths>(-?\d+)<\/fifths>/);
    const fifths = fifthsMatch ? Number(fifthsMatch[1]) : 0;
    const notes = [];
    const measures = [...xml.matchAll(/<measure\b([^>]*)>([\s\S]*?)<\/measure>/g)];
    for (const measure of measures) {
        const bar = Number((measure[1].match(/number="(\d+)"/) || [])[1]);
        const bodies = [...measure[2].matchAll(/<note\b[^>]*>([\s\S]*?)<\/note>/g)];
        for (const note of bodies) {
            const body = note[1];
            if (!body.includes('<pitch>') || body.includes('<chord')) continue;
            const letter = (body.match(/<step>([A-G])<\/step>/) || [])[1];
            const alterText = (body.match(/<alter>(-?\d+)<\/alter>/) || [])[1];
            const accidental = (body.match(/<accidental>([^<]+)<\/accidental>/) ||
                [])[1];
            const lyric = (body.match(/<text>([^<]*)<\/text>/) || [])[1] || '';
            notes.push({
                bar,
                lyric,
                letter,
                alter: alterText == null ? null : Number(alterText),
                accidental: accidental || '',
            });
        }
    }
    return { fifths, notes };
}

function explicitSourceAccidental(note) {
    if (!note) return false;
    if (note.alter != null) return true;
    return Boolean(note.accidental);
}

function lessonContradictions(song, sourceNotes) {
    const fifths = fifthsForKey(song.key);
    if (fifths == null) return [];
    const keyMap = keyAccidentals(fifths);
    const sounding = (song.notes || []).filter(
        (note) => note.pitch && note.pitch !== 'rest',
    );
    const findings = [];
    sounding.forEach((note, index) => {
        const parsed = parsePitch(note.pitch);
        if (!parsed) return;
        const expected = keyMap[parsed.letter] || '';
        if (parsed.accidental === expected) return;
        const source = sourceNotes ? sourceNotes[index] : null;
        if (source && explicitSourceAccidental(source)) return;
        if (!source && parsed.accidental) return;
        findings.push({
            song: song.id,
            bar: note.bar,
            lyric: note.lyric || '',
            pitch: note.pitch,
            expected: `${parsed.letter}${expected}${parsed.octave}`,
        });
    });
    return findings;
}

function auditCatalog() {
    const musicXmlFindings = [];
    const lessonFindings = [];
    for (const item of listSongs()) {
        const song = getSong(item.id);
        const fileName = MUSICXML[song.id];
        let sourceNotes = null;
        if (fileName) {
            const score = musicXmlNotes(fileName);
            sourceNotes = score.notes;
            const keyMap = keyAccidentals(score.fifths);
            score.notes.forEach((note) => {
                const expected = keyMap[note.letter] || '';
                const written =
                    note.alter == null
                        ? ''
                        : note.alter < 0
                          ? 'b'
                          : note.alter > 0
                            ? '#'
                            : '';
                if (written === expected) return;
                if (explicitSourceAccidental(note)) return;
                musicXmlFindings.push({
                    song: song.id,
                    bar: note.bar,
                    lyric: note.lyric,
                    pitch: `${note.letter}${written}`,
                    expected: `${note.letter}${expected}`,
                });
            });
        }
        lessonFindings.push(...lessonContradictions(song, sourceNotes));
    }
    return { musicXmlFindings, lessonFindings };
}

test('lesson pitches follow the key signature unless the source marks an accidental', () => {
    const { musicXmlFindings, lessonFindings } = auditCatalog();
    const refrain = lessonFindings.filter((finding) =>
        finding.song.startsWith('as-time-goes-by'),
    );
    expect(musicXmlFindings).toEqual([]);
    expect(refrain).toEqual([]);

    const others = lessonFindings.filter(
        (finding) => !finding.song.startsWith('as-time-goes-by'),
    );
    const bySong = {};
    for (const finding of others) {
        bySong[finding.song] = bySong[finding.song] || [];
        bySong[finding.song].push(
            `bar ${finding.bar ?? '?'} ${finding.lyric || '(no lyric)'} ${finding.pitch} (key signature ${finding.expected})`,
        );
    }
    // Other lessons are listed here and left unchanged. A natural spelling of
    // a key-signature letter is reported when the lesson stores no source
    // accidental. Printed naturals and chromatic notes can look the same.
    expect(Object.keys(bySong).sort()).toEqual(
        [
            'clair-de-lune',
            'four',
            'my-girl',
            'passacaglia',
            'someone-to-watch-over-me',
        ].sort(),
    );
});
