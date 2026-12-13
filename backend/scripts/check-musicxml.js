#!/usr/bin/env node
/**
 * Fail when a scored lesson plays a different pitch, duration, or lyric
 * than its MusicXML file.
 */

const { checkLessons } = require('../src/services/musicxmlCheck');

const problems = checkLessons();
if (problems.length > 0) {
    console.error(problems.join('\n'));
    process.exit(1);
}
console.log('MusicXML matches the notes, durations, and lyrics the app plays.');
