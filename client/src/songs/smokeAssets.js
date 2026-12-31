const base = import.meta.env.BASE_URL || '/';

export const SMOKY_GREEN_ORB = `${base}assets/smoky_green_orb.gif`;
export const SMOKY_GREEN_ORB_STILL = `${base}assets/smoky_green_orb_still.png`;
export const SMOKY_GOLD_NOTE = `${base}assets/smoky_gold_note.gif`;
export const SMOKY_GOLD_NOTE_STILL = `${base}assets/smoky_gold_note_still.png`;

export function prefersReducedMotion() {
    return Boolean(
        typeof window !== 'undefined'
        && window.matchMedia
        && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    );
}

export function smokeSrc(animated, still, reduced) {
    return reduced ? still : animated;
}
