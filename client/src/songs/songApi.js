const API_BASE = import.meta.env.VITE_API_URL || '/api';

export async function fetchSongs(instrument) {
    const query = instrument ? `?instrument=${encodeURIComponent(instrument)}` : '';
    const response = await fetch(`${API_BASE}/songs${query}`);

    if (!response.ok) {
        throw new Error(`Unable to load songs (${response.status})`);
    }

    const data = await response.json();
    return data.songs;
}

export async function fetchSong(id) {
    const response = await fetch(`${API_BASE}/songs/${encodeURIComponent(id)}`);

    if (!response.ok) {
        throw new Error(`Unable to load song (${response.status})`);
    }

    return response.json();
}
