# Melody sources

Two lessons are built from MusicXML in this folder. The app plays those notes, durations, and lyric syllables. `backend/scripts/check-musicxml.js` fails if they drift. GitHub Actions runs that check on every push and pull request.

| Lesson | File |
| --- | --- |
| Someone to Watch Over Me | `someone-to-watch-over-me.musicxml` |
| Take Me Out to the Ball Game | `take-me-out-to-the-ball-game.musicxml` |

The files are melody and lyrics only. Chord symbols are not part of the lesson. Watch Over Me is the Eb lead sheet Stum supplied (verse, then refrain). Ball Game is the C-major chorus the lesson already plays.

## Getting a MusicXML file for free

Use any of these. Proofread the pitches, rhythms, and syllables before replacing a file here. The checker only knows that the app matches the file. It does not know that the file matches the sheet you meant.

**MuseScore Studio.** The desktop app is free. Open the score and use File, Export, MusicXML (uncompressed `.musicxml`, or `.xml`). A compressed `.mxl` is a zip of that file. Unzip it before putting it in this folder.

**Public-domain scores.**

- [OpenScore](https://openscore.cc/) publishes MusicXML for public-domain music.
- [IMSLP](https://imslp.org/) hosts public-domain scans and, for some works, MusicXML or other editions you can export.
- [Mutopia](https://www.mutopiaproject.org/) hosts public-domain scores, many with LilyPond sources you can open in MuseScore and export as MusicXML.

**A PDF or a photo.** [Audiveris](https://github.com/Audiveris/audiveris) is free optical music recognition. It reads a PDF or an image and writes MusicXML. Recognition mistakes are common, so play the result in MuseScore and correct it against the page before using it as a lesson source.

**Looking at a file in Python.** [music21](https://www.music21.org/) is free (`pip install music21`). It is not required for the checker. The checker is the small parser in `backend/src/services/musicxml.js`.

```python
from music21 import converter
score = converter.parse('someone-to-watch-over-me.musicxml')
for note in score.parts[0].flatten().notesAndRests:
    lyric = note.lyric or ''
    print(note.pitch if note.isNote else 'rest', note.quarterLength, lyric)
```

## Replacing a lesson

1. Put the proofread MusicXML at the path in the table. Keep one melody part. Put the sung syllable on lyric 1, and a second verse on lyric 2 when the same notes carry two lines.
2. From `backend`, run `node scripts/check-musicxml.js`.
3. The lesson builder reads the file when the catalog loads. If you changed pitches, update the fingering map in the song module for any new pitch, then rebuild so `client/src/songs/staticCatalog.json` matches.
