import {
    SMOKY_GOLD_NOTE,
    SMOKY_GOLD_NOTE_STILL,
    SMOKY_GREEN_ORB,
    SMOKY_GREEN_ORB_STILL,
    smokeSrc,
} from '../songs/smokeAssets';
import { SMOKE_CROSSFADE_MS } from '../songs/hankTalking';

const layer = {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    borderRadius: '50%',
    clipPath: 'circle(50%)',
    filter: 'brightness(1.3) saturate(1.2)',
    pointerEvents: 'none',
    transition: `opacity ${SMOKE_CROSSFADE_MS}ms ease`,
};

export default function SmokeFill({ talking = false, reduced = false, goldTestId, greenTestId }) {
    const goldSrc = smokeSrc(SMOKY_GOLD_NOTE, SMOKY_GOLD_NOTE_STILL, reduced);
    const greenSrc = smokeSrc(SMOKY_GREEN_ORB, SMOKY_GREEN_ORB_STILL, reduced);

    return (
        <>
            <img
                data-testid={goldTestId}
                alt=""
                src={goldSrc}
                style={{ ...layer, opacity: talking ? 0 : 1 }}
            />
            <img
                data-testid={greenTestId}
                alt=""
                src={greenSrc}
                style={{ ...layer, opacity: talking ? 1 : 0 }}
            />
        </>
    );
}
