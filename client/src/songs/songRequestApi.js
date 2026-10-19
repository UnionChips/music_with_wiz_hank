export async function requestSong({ song, instrument, skillLevel, style }) {
    const response = await fetch('/api/song-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ song, instrument, skillLevel, style }),
    });
    if (!response.ok) throw new Error(`Unable to process song request (${response.status})`);
    return response.json();
}
