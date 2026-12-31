export const SMOKE_CROSSFADE_MS = 300;

function flagFromParams(params) {
    const value = params.get('hankTalking');
    return value === '1' || value === 'true';
}

export function hankTalkingFromLocation(search = '', hash = '') {
    const query = search.startsWith('?') ? search.slice(1) : search;
    if (flagFromParams(new URLSearchParams(query))) return true;
    const mark = hash.indexOf('?');
    if (mark === -1) return false;
    return flagFromParams(new URLSearchParams(hash.slice(mark + 1)));
}

export function readHankTalkingQuery() {
    if (typeof window === 'undefined') return false;
    return hankTalkingFromLocation(window.location.search, window.location.hash);
}

export function speechHoldMs(text) {
    const words = String(text || '')
        .trim()
        .split(/\s+/)
        .filter(Boolean).length;
    return Math.min(12000, Math.max(1600, words * 280));
}
