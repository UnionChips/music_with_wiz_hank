import staticSongs from './staticCatalog.json';
import { applyLocalFourMelody } from './localMelody.js';

// eager:false so a missing gitignored file does not fail the build.
// The glob only matches client/src/songs/local/four.melody.json.
const fourMelodyLoaders = import.meta.glob('./local/four.melody.json', {
    eager: false,
    import: 'default',
});

async function withLocalFourMelody(song) {
    if (!song || song.id !== 'four') return song;
    const load = Object.values(fourMelodyLoaders)[0];
    if (!load) return song;
    try {
        return applyLocalFourMelody(song, await load());
    } catch {
        return song;
    }
}

const API_BASE = import.meta.env.VITE_API_URL || '/api';
const STATIC = import.meta.env.VITE_STATIC === 'true';

function toPublicSong(song) {
    const { notes, ...metadata } = song;
    return {
        ...metadata,
        noteCount: Array.isArray(notes) ? notes.length : 0,
    };
}

function staticList(instrument) {
    return staticSongs
        .filter((song) => !instrument || song.instrument === instrument)
        .map(toPublicSong);
}

function staticSong(id) {
    return staticSongs.find((song) => song.id === id) || null;
}

async function readJson(response) {
    try {
        return await response.json();
    } catch {
        return null;
    }
}

export async function fetchSongs(instrument) {
    if (!STATIC) {
        const query = instrument
            ? `?instrument=${encodeURIComponent(instrument)}`
            : '';
        try {
            const response = await fetch(`${API_BASE}/songs${query}`);
            if (response.ok) {
                const data = await readJson(response);
                if (data && Array.isArray(data.songs)) return data.songs;
            }
        } catch {
            // The studio server is not reachable; use the bundled library.
        }
    }

    return staticList(instrument);
}

export async function fetchSong(id) {
    if (!STATIC) {
        try {
            const response = await fetch(
                `${API_BASE}/songs/${encodeURIComponent(id)}`,
            );
            if (response.ok) {
                const data = await readJson(response);
                if (data && data.id) return withLocalFourMelody(data);
            }
        } catch {
            // The studio server is not reachable; use the bundled library.
        }
    }

    const song = staticSong(id);
    if (song) return withLocalFourMelody(song);
    throw new Error('This song needs the full studio server.');
}
