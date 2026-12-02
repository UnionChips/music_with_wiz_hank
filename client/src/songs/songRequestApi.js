const API_BASE = import.meta.env.VITE_API_URL || '/api';
const SERVER_NOTE = 'Asking for a new song needs the full studio server.';

export async function requestSong({ song, instrument, skillLevel, style }) {
    if (import.meta.env.VITE_STATIC === 'true') {
        throw new Error(SERVER_NOTE);
    }

    let response;
    try {
        response = await fetch(`${API_BASE}/song-request`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ song, instrument, skillLevel, style }),
        });
    } catch {
        throw new Error(SERVER_NOTE);
    }

    let data = null;
    try {
        data = await response.json();
    } catch {
        data = null;
    }

    if (!response.ok || !data) {
        throw new Error(data?.error || SERVER_NOTE);
    }
    return data;
}
