const { getSong, listSongs } = require('../services/songCatalog');

const publicSong = (song) => {
    const { notes, ...metadata } = song;
    return { ...metadata, noteCount: notes.length };
};

const getSongs = async (req, res) => {
    const { instrument } = req.query;
    const songs = await req.app.locals.db.getSongs(instrument);
    res.json({ songs: songs.map(publicSong) });
};

const getSongById = async (req, res) => {
    const song = await req.app.locals.db.getSong(req.params.id);
    if (!song) return res.status(404).json({ error: 'Song not found' });
    res.json(song);
};

const getSongSection = async (req, res) => {
    const song = await req.app.locals.db.getSong(req.params.id);
    if (!song) return res.status(404).json({ error: 'Song not found' });
    const section = song.sections.find(({ id }) => id === req.params.sectionId);
    if (!section) return res.status(404).json({ error: 'Song section not found' });
    const index = song.sections.findIndex(({ id }) => id === section.id);
    const next = song.sections[index + 1];
    const notes = song.notes.filter((note) => note.id >= section.startNote && (!next || note.id < next.startNote));
    res.json({ ...section, songId: song.id, notes });
};

module.exports = { getSongs, getSongById, getSongSection, publicSong };
