/**
 * Gnossienne No. 3 guitar chart, first position.
 * Source pitches are the validated Viotin melody. Standard tuning.
 * Frets 0–4 only, one finger per fret. A note outside that range
 * moves by octaves until it fits, and every shift is flagged.
 */

const OPEN_MIDI = { 6: 40, 5: 45, 4: 50, 3: 55, 2: 59, 1: 64 };
const LETTER = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const MAX_FRET = 4;

function midiOf(pitch) {
    const match = String(pitch).match(/^([A-G])([#b])?(\d)$/);
    if (!match) return null;
    let pc = LETTER[match[1]];
    if (match[2] === '#') pc += 1;
    if (match[2] === 'b') pc -= 1;
    return (Number(match[3]) + 1) * 12 + pc;
}

function shiftPitch(pitch, octaves) {
    const match = String(pitch).match(/^([A-G][#b]?)(\d)$/);
    if (!match) throw new Error(`Bad pitch ${pitch}`);
    return `${match[1]}${Number(match[2]) + octaves}`;
}

function spotsFor(midi) {
    const spots = [];
    for (const string of [1, 2, 3, 4, 5, 6]) {
        const fret = midi - OPEN_MIDI[string];
        if (fret >= 0 && fret <= MAX_FRET) {
            spots.push({ string, fret, finger: fret });
        }
    }
    return spots;
}

function chooseSpot(spots, previous) {
    if (!previous) {
        return [...spots].sort(
            (left, right) =>
                left.fret - right.fret || left.string - right.string,
        )[0];
    }
    return [...spots].sort((left, right) => {
        const leftCost =
            Math.abs(left.string - previous.string) * 2 +
            Math.abs(left.fret - previous.fret);
        const rightCost =
            Math.abs(right.string - previous.string) * 2 +
            Math.abs(right.fret - previous.fret);
        return (
            leftCost - rightCost ||
            left.fret - right.fret ||
            left.string - right.string
        );
    })[0];
}

function placePitch(pitch, previous) {
    const writtenMidi = midiOf(pitch);
    if (writtenMidi == null) throw new Error(`Bad pitch ${pitch}`);
    let octaves = 0;
    let midi = writtenMidi;
    let spots = spotsFor(midi);
    while (!spots.length && octaves > -4) {
        octaves -= 1;
        midi -= 12;
        spots = spotsFor(midi);
    }
    while (!spots.length && octaves < 4) {
        octaves += 1;
        midi += 12;
        spots = spotsFor(midi);
    }
    if (!spots.length) {
        throw new Error(`${pitch} cannot be placed in frets 0–4`);
    }
    const spot = chooseSpot(spots, previous);
    const played = shiftPitch(pitch, octaves);
    if (midiOf(played) !== OPEN_MIDI[spot.string] + spot.fret) {
        throw new Error(
            `${played} does not match string ${spot.string} fret ${spot.fret}`,
        );
    }
    return {
        writtenPitch: pitch,
        pitch: played,
        octaveShift: octaves,
        string: spot.string,
        fret: spot.fret,
        finger: spot.finger,
    };
}

function buildGnossienneGuitar(sourceNotes) {
    const notes = [];
    const octaveShifts = [];
    let previous = null;
    for (const source of sourceNotes) {
        const placed = placePitch(source.pitch, previous);
        previous = placed;
        const note = {
            ...source,
            string: placed.string,
            fret: placed.fret,
            finger: placed.finger,
            pitch: placed.pitch,
            writtenPitch: placed.writtenPitch,
            octaveShift: placed.octaveShift,
        };
        notes.push(note);
        if (placed.octaveShift !== 0) {
            octaveShifts.push({
                id: source.id,
                writtenPitch: placed.writtenPitch,
                pitch: placed.pitch,
                octaveShift: placed.octaveShift,
                string: placed.string,
                fret: placed.fret,
            });
        }
    }
    return { notes, octaveShifts };
}

module.exports = {
    midiOf,
    spotsFor,
    placePitch,
    buildGnossienneGuitar,
    OPEN_MIDI,
    MAX_FRET,
};
