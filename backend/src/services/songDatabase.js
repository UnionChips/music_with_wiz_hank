const { getSong, listSongs } = require('../services/songCatalog');

function publicSong(song) {
    const { notes, ...metadata } = song;
    return { ...metadata, noteCount: notes.length };
}

function getCatalogSongs() {
    return listSongs();
}

async function seedSongs(db) {
    await db.removeSong('simple-melody');
    const songs = getCatalogSongs();
    for (const metadata of songs) {
        const song = getSong(metadata.id);
        await db.upsertSong({
            ...metadata,
            notes: song.notes,
            sections: song.sections || [],
            audio: song.audio || null,
        });
    }
}

module.exports = { getCatalogSongs, publicSong, seedSongs };
