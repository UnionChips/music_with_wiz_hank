/**
 * A small MusicXML reader and writer for a single melody part.
 * No paid libraries. It keeps the notes a lesson plays: pitch, quarter-length,
 * and lyric syllables (including a second lyric line). Chord tones, grace
 * notes, and harmony are ignored.
 */

const STEP_ALTER = {
    '-1': { C: 'Cb', D: 'Db', E: 'Eb', F: 'Fb', G: 'Gb', A: 'Ab', B: 'Bb' },
    0: { C: 'C', D: 'D', E: 'E', F: 'F', G: 'G', A: 'A', B: 'B' },
    1: { C: 'C#', D: 'D#', E: 'E#', F: 'F#', G: 'G#', A: 'A#', B: 'B#' },
};

function decodeXml(text) {
    return String(text)
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&apos;/g, "'")
        .replace(/&amp;/g, '&');
}

function encodeXml(text) {
    return String(text)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');
}

function tagBodies(xml, tag) {
    const found = [];
    const pattern = new RegExp(`<${tag}\\b([^>]*)>([\\s\\S]*?)</${tag}>`, 'g');
    let match = pattern.exec(xml);
    while (match) {
        found.push({ attrs: match[1], body: match[2] });
        match = pattern.exec(xml);
    }
    return found;
}

function selfClosing(xml, tag) {
    return new RegExp(`<${tag}\\b[^>]*/>`).test(xml);
}

function childText(xml, tag) {
    const match = xml.match(
        new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)</${tag}>`),
    );
    return match ? match[1].trim() : '';
}

function attr(attrs, name) {
    const match = attrs.match(new RegExp(`${name}="([^"]*)"`));
    return match ? decodeXml(match[1]) : '';
}

function pitchName(pitchXml) {
    const step = childText(pitchXml, 'step');
    const alterText = childText(pitchXml, 'alter');
    const octave = childText(pitchXml, 'octave');
    const alter = alterText === '' ? 0 : Number(alterText);
    const spelling = (STEP_ALTER[alter] || {})[step];
    if (!spelling || !octave) {
        throw new Error(`Unreadable pitch: ${pitchXml}`);
    }
    return `${spelling}${octave}`;
}

function tieFlags(noteXml) {
    return {
        tieStart: /<tie\b[^>]*\btype="start"/.test(noteXml),
        tieStop: /<tie\b[^>]*\btype="stop"/.test(noteXml),
    };
}

function lyricsOf(noteXml) {
    const lyrics = {};
    for (const lyric of tagBodies(noteXml, 'lyric')) {
        const number = attr(lyric.attrs, 'number') || '1';
        lyrics[number] = decodeXml(childText(lyric.body, 'text'));
    }
    return {
        lyric: lyrics['1'] || '',
        lyric2: lyrics['2'] || '',
    };
}

function noteDuration(noteXml, divisions) {
    const raw = Number(childText(noteXml, 'duration'));
    if (!Number.isFinite(raw) || raw <= 0) {
        throw new Error(`Note is missing a duration: ${noteXml.slice(0, 120)}`);
    }
    return raw / divisions;
}

/**
 * Read the first part of a score-partwise file.
 * Returns { quartersPerBeat, beatsPerBar, events }.
 * events are in play order: { pitch, quarters, lyric, lyric2, bar, tieStart, tieStop }.
 * pitch is "rest" or a spelled pitch such as "Eb4".
 * tieStart and tieStop follow the MusicXML tie marks. A tied continuation
 * keeps its own written length. Nothing is merged or padded.
 */
function parseMusicXml(xml) {
    const part = tagBodies(xml, 'part')[0];
    if (!part) throw new Error('MusicXML has no part');

    let divisions = 1;
    let quartersPerBeat = 1;
    let beatsPerBar = 4;
    const events = [];
    const measures = tagBodies(part.body, 'measure');

    measures.forEach((measure, index) => {
        const bar = Number(attr(measure.attrs, 'number')) || index + 1;
        const attributes = tagBodies(measure.body, 'attributes')[0];
        if (attributes) {
            const nextDivisions = Number(
                childText(attributes.body, 'divisions'),
            );
            if (Number.isFinite(nextDivisions) && nextDivisions > 0)
                divisions = nextDivisions;
            const beats = Number(childText(attributes.body, 'beats'));
            const beatType = Number(childText(attributes.body, 'beat-type'));
            if (Number.isFinite(beats) && beats > 0) beatsPerBar = beats;
            if (Number.isFinite(beatType) && beatType > 0)
                quartersPerBeat = 4 / beatType;
        }

        const tokens = [];
        const tokenPattern =
            /<(note|backup|forward)\b([^>]*)(?:\/>|>([\s\S]*?)<\/\1>)/g;
        let token = tokenPattern.exec(measure.body);
        while (token) {
            tokens.push({ kind: token[1], body: token[3] || '' });
            token = tokenPattern.exec(measure.body);
        }

        for (const item of tokens) {
            if (item.kind === 'backup' || item.kind === 'forward') continue;
            const body = item.body;
            if (selfClosing(body, 'grace') || body.includes('<grace')) continue;
            if (selfClosing(body, 'chord') || body.includes('<chord')) continue;
            const quarters = noteDuration(body, divisions);
            const isRest = selfClosing(body, 'rest') || body.includes('<rest');
            const pitchXml = tagBodies(body, 'pitch')[0];
            const { lyric, lyric2 } = lyricsOf(body);
            const { tieStart, tieStop } = tieFlags(body);
            events.push({
                pitch: isRest ? 'rest' : pitchName(pitchXml.body),
                quarters,
                lyric,
                lyric2,
                bar,
                tieStart,
                tieStop,
            });
        }
    });

    return { quartersPerBeat, beatsPerBar, events };
}

function typeFor(quarters) {
    const kinds = [
        [4, 'whole', false],
        [3, 'half', true],
        [2, 'half', false],
        [1.5, 'quarter', true],
        [1, 'quarter', false],
        [0.75, 'eighth', true],
        [0.5, 'eighth', false],
        [0.25, '16th', false],
    ];
    const found = kinds.find(([value]) => Math.abs(value - quarters) < 1e-6);
    if (!found) return '';
    return `<type>${found[1]}</type>${found[2] ? '<dot/>' : ''}`;
}

function alterFor(spelling) {
    if (spelling.length === 1) return null;
    if (spelling[1] === 'b') return -1;
    if (spelling[1] === '#') return 1;
    throw new Error(`Cannot spell ${spelling}`);
}

function noteXml(event, divisions) {
    const duration = Math.round(event.quarters * divisions);
    const printed = typeFor(event.quarters);
    let head;
    if (event.pitch === 'rest') {
        head = '<rest/>';
    } else {
        const match = event.pitch.match(/^([A-G])([#b]?)(\d)$/);
        if (!match) throw new Error(`Bad pitch ${event.pitch}`);
        const alter = alterFor(`${match[1]}${match[2]}`);
        head = `<pitch><step>${match[1]}</step>${
            alter == null ? '' : `<alter>${alter}</alter>`
        }<octave>${match[3]}</octave></pitch>`;
    }
    const lyrics = [];
    if (event.lyric) {
        lyrics.push(
            `<lyric number="1"><text>${encodeXml(event.lyric)}</text></lyric>`,
        );
    }
    if (event.lyric2) {
        lyrics.push(
            `<lyric number="2"><text>${encodeXml(event.lyric2)}</text></lyric>`,
        );
    }
    return `<note>${head}<duration>${duration}</duration>${printed}${lyrics.join('')}</note>`;
}

function toMusicXml({
    title,
    composer,
    lyricist,
    fifths,
    beats,
    beatType,
    divisions,
    measures,
}) {
    const body = measures
        .map((events, index) => {
            const attributes =
                index === 0
                    ? `<attributes><divisions>${divisions}</divisions><key><fifths>${fifths}</fifths></key><time><beats>${beats}</beats><beat-type>${beatType}</beat-type></time><clef><sign>G</sign><line>2</line></clef></attributes>`
                    : '';
            return `<measure number="${index + 1}">${attributes}${events
                .map((event) => noteXml(event, divisions))
                .join('')}</measure>`;
        })
        .join('');
    return `<?xml version="1.0" encoding="UTF-8"?>
<score-partwise version="4.0">
  <work><work-title>${encodeXml(title)}</work-title></work>
  <identification>
    <creator type="composer">${encodeXml(composer)}</creator>
    ${lyricist ? `<creator type="lyricist">${encodeXml(lyricist)}</creator>` : ''}
  </identification>
  <part-list><score-part id="P1"><part-name>Melody</part-name></score-part></part-list>
  <part id="P1">${body}</part>
</score-partwise>
`;
}

module.exports = {
    parseMusicXml,
    toMusicXml,
};
