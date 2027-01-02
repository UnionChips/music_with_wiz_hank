import React from 'react';
import { alternateStringSpots, EIGHTH_FINGER_SEMI, semitonesAboveOpen } from '../songs/violinFingering';
import ViotinHeadstock from './ViotinHeadstock';

const BASE_BOARD = 460;
const TAPE_PX = 12;
const NUT_PX = 18;
const OPEN_DOT = 40;
const BOARD_PAD = 26;
// Previous first-position tape tops, used only to measure one half-step.
const OLD_TAPE_TOPS = [22, 38, 53, 62].map((pct) => (pct / 100) * BASE_BOARD);
const OLD_CENTERS = OLD_TAPE_TOPS.map((top) => top + TAPE_PX / 2);
// One half-step: the old gap from the 0.5 spot up to the 1st tape.
const HALF_STEP = OLD_CENTERS[0] - (OLD_TAPE_TOPS[0] + NUT_PX + TAPE_PX / 2) / 2;
// 1st, 2nd, and 3rd move up together by that half-step.
// The 3rd tape then sits one half-step below the 2nd, the B–C gap on the G string.
const TAPE_CENTERS = (() => {
  const first = OLD_CENTERS[0] - HALF_STEP;
  const secondBefore = OLD_CENTERS[1] - HALF_STEP;
  // 2nd tape moves up by 15% of the gap to the 1st tape. The other tapes stay.
  const secondPlaced = secondBefore - 0.15 * (secondBefore - first);
  const thirdPlaced = secondBefore + HALF_STEP;
  // 1) 3rd moves toward the 2nd so that gap shrinks by 20%.
  const thirdCloser = secondPlaced + (thirdPlaced - secondPlaced) * 0.8;
  // 2) 2nd and 3rd move together so the 1st-2nd gap shrinks by 20%.
  const shift = (secondPlaced - first) * 0.2;
  const second = secondPlaced - shift;
  const third = thirdCloser - shift;
  // 4th, 7th, and 8th stay on the previous layout, which used thirdPlaced.
  const eighth = BASE_BOARD - 28;
  const gap = (eighth - thirdPlaced) / 5;
  const fifthPlaced = thirdPlaced + gap * 2;
  const sixthPlaced = thirdPlaced + gap * 3;
  // 3) 5th and 6th move toward each other so that gap shrinks by 10%.
  const mid = (fifthPlaced + sixthPlaced) / 2;
  const half = ((sixthPlaced - fifthPlaced) * 0.9) / 2;
  const fourthPlaced = thirdPlaced + gap;
  // C–D is a whole step, same span as A–B, so the 3rd-4th gap matches the 1st-2nd gap.
  const wholeStep = second - first;
  const fourth = third + wholeStep;
  const lift = fourthPlaced - fourth;
  const placed = [
    first,
    second,
    third,
    fourth,
    mid - half - lift,
    mid + half - lift,
    thirdPlaced + gap * 4 - lift,
    eighth - lift,
  ];
  // 1st moves up by 10% of the nut-to-1st gap. 3rd moves 7% closer to the 2nd.
  // 6th moves 4% closer to the 5th. The other lines stay put.
  placed[0] -= (placed[0] - NUT_PX) * 0.10;
  placed[2] -= (placed[2] - placed[1]) * 0.07;
  placed[5] -= (placed[5] - placed[4]) * 0.04;
  return placed;
})();
export const BOARD_WIDTH = 220;
const TAPE_LABELS = [
  '1st finger',
  '2nd finger',
  '3rd finger',
  '4th finger',
  '5th finger',
  '6th finger',
  '7th finger',
  '8th finger',
];
// Semitone → neighboring whole-finger tapes. Whole fingers land on a tape.
const SEMI_TAPES = {
  2: [0, 0],
  3: [1, 1],
  5: [2, 2],
  7: [3, 3],
  9: [4, 4],
  10: [5, 5],
  12: [6, 6],
  14: [7, 7],
  1: ['nut', 0],
  4: [1, 2],
  6: [2, 3],
  8: [3, 4],
  11: [5, 6],
  13: [6, 7],
};

export function tapeCenter(index) {
  return TAPE_CENTERS[index];
}

export function yForSemitone(semi) {
  if (semi <= 0) return NUT_PX + OPEN_DOT / 2;
  const pair = SEMI_TAPES[semi];
  if (pair) {
    const top = pair[0] === 'nut' ? NUT_PX : TAPE_CENTERS[pair[0]];
    const bottom = TAPE_CENTERS[pair[1]];
    return (top + bottom) / 2;
  }
  if (semi > 14) {
    const step = (TAPE_CENTERS[7] - TAPE_CENTERS[6]) / 2;
    return TAPE_CENTERS[7] + (semi - 14) * step;
  }
  return TAPE_CENTERS[0];
}

export default function ViotinFingerboard({
  activeNote,
  nextNote,
  showActiveNote = true,
  showNextNote = true,
  instrument = 'viotin',
  hankTalking = false,
  showOtherStrings = false,
}) {
  const liveNoteName = showActiveNote && activeNote?.pitch && activeNote.pitch !== 'rest'
    ? String(activeNote.pitch).replace(/[0-9]/g, '')
    : '';
  const stringData = [
    { name: 'G', color: '#d97c7c' },
    { name: 'D', color: '#8bba8b' },
    { name: 'A', color: '#d99696' },
    { name: 'E', color: '#e6c27a' },
  ];

  const OPEN_DROP = Math.round(0.2 * (TAPE_CENTERS[1] - TAPE_CENTERS[0]));
  const tapes = TAPE_LABELS.map((label, index) => ({
    label,
    top: TAPE_CENTERS[index] - TAPE_PX / 2,
    center: TAPE_CENTERS[index],
  }));

  const getDotX = (stringIndex) => {
    const visualIndex = 3 - stringIndex;
    return `${(visualIndex * 25) + 12.5}%`;
  };

  const semiForFinger = (finger) => {
    const whole = { 0: 0, 1: 2, 2: 3, 3: 5, 4: 7, 5: 9, 6: 10, 7: 12, 8: 14 };
    if (whole[finger] != null) return whole[finger];
    const lower = Math.floor(finger);
    const upper = Math.ceil(finger);
    if (whole[lower] == null || whole[upper] == null) return null;
    return whole[lower] + (whole[upper] - whole[lower]) * (finger - lower);
  };

  const semiOf = (note) => {
    if (!note) return 0;
    const reached = Number(note.reach);
    if (Number.isFinite(reached) && reached > 0) return reached;
    const semi = semitonesAboveOpen(note.string, note.pitch);
    if (semi != null && semi >= 0) return semi;
    return semiForFinger(Number(note.finger)) || 0;
  };

  const otherSpots = showOtherStrings && showActiveNote && activeNote?.pitch
    ? alternateStringSpots(activeNote)
    : [];
  const shownSemis = [activeNote, nextNote]
    .filter((note) => note && note.finger !== undefined)
    .map(semiOf);
  const noteSemi = Math.max(7, ...shownSemis, ...otherSpots.map((spot) => spot.semi), 0);
  const maxSemi = Math.max(noteSemi, EIGHTH_FINGER_SEMI);
  const BOARD_PX = Math.max(TAPE_CENTERS[7] + BOARD_PAD, yForSemitone(maxSemi) + BOARD_PAD);

  const getDotY = (finger, pitch, stringIndex, reach) => {
    const reached = Number(reach);
    if (Number.isFinite(reached) && reached > 7) return yForSemitone(reached);
    const semi = semitonesAboveOpen(stringIndex, pitch);
    if (semi != null && semi >= 0) return yForSemitone(semi);
    const fromFinger = semiForFinger(Number(finger));
    if (fromFinger != null) return yForSemitone(fromFinger);
    return TAPE_CENTERS[0];
  };

  const isOpenNote = (note) => Number(note?.finger) === 0 && !(Number(note?.reach) > 7);
  const dotTop = (note) => getDotY(note.finger, note.pitch, note.string, note.reach);

  const pitchBadgePosition = (note) => {
    const onHighString = Number(note.string) === 0;
    return {
      left: `calc(${getDotX(note.string)} + ${onHighString ? -30 : 30}px)`,
      top: `${dotTop(note)}px`,
      transform: onHighString ? 'translate(-100%, -50%)' : 'translate(0, -50%)',
    };
  };

  const openOnString = (stringNumber, note, shown) => (
    shown && isOpenNote(note) && Number(note.string) === stringNumber
  );

  const positionNote = (showActiveNote && activeNote) || (showNextNote && nextNote) || null;
  const positionText = positionNote?.positionMark
    ? `Pos ${positionNote.positionMark}${positionNote.beyond ? ' · beyond 8th line' : ''}${positionNote.shift ? ' · shift' : ''}`
    : '';

  return (
    <div style={{
      width: '100%',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      position: 'relative',
      overflow: 'visible',
      fontFamily: 'sans-serif',
      paddingBottom: '12px',
    }}>
      {instrument === 'guitar' ? (
        <div style={{
          position: 'relative',
          width: '120px',
          height: '72px',
          marginBottom: '8px',
          backgroundColor: '#8b4513',
          borderTopLeftRadius: '30px',
          borderTopRightRadius: '30px',
          border: '4px solid #5c2e0b',
          borderBottom: 'none',
          boxShadow: 'inset 0 10px 15px rgba(0,0,0,0.5)',
          flex: '0 0 auto',
        }}>
          <div style={{ position: 'absolute', left: '-22px', top: '20px', width: '26px', height: '18px', backgroundColor: '#111', borderRadius: '8px' }} />
          <div style={{ position: 'absolute', right: '-22px', top: '20px', width: '26px', height: '18px', backgroundColor: '#111', borderRadius: '8px' }} />
          <div style={{ position: 'absolute', left: '-22px', top: '50px', width: '26px', height: '18px', backgroundColor: '#111', borderRadius: '8px' }} />
          <div style={{ position: 'absolute', right: '-22px', top: '50px', width: '26px', height: '18px', backgroundColor: '#111', borderRadius: '8px' }} />
        </div>
      ) : (
        <ViotinHeadstock hankTalking={hankTalking} liveNoteName={liveNoteName} />
      )}

      <div style={{
        position: 'relative',
        width: `${BOARD_WIDTH}px`,
        height: '46px',
        marginTop: '-10px',
        flex: '0 0 auto',
        overflow: 'visible',
        zIndex: 6,
      }}>
        {stringData.map((str) => {
          const stringNumber = 3 - stringData.indexOf(str);
          const activeOpen = openOnString(stringNumber, activeNote, showActiveNote);
          const nextOpen = openOnString(stringNumber, nextNote, showNextNote);
          const zeroStyle = (color, border, fontSize, zIndex) => ({
            position: 'absolute',
            left: getDotX(stringNumber),
            bottom: `${-OPEN_DROP}px`,
            transform: 'translateX(-50%)',
            width: `${OPEN_DOT}px`,
            height: `${OPEN_DOT}px`,
            boxSizing: 'border-box',
            borderRadius: '50%',
            backgroundColor: color,
            border,
            color: color === '#ef4444' ? 'black' : 'white',
            fontWeight: '900',
            fontSize,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex,
          });
          return (
            <React.Fragment key={str.name}>
              <div style={{
                position: 'absolute',
                left: getDotX(stringNumber),
                bottom: 0,
                transform: 'translateX(-50%)',
                backgroundColor: str.color,
                color: 'black',
                fontWeight: '900',
                fontSize: '22px',
                padding: '8px 12px',
                borderRadius: '8px',
                boxShadow: '0 4px 6px rgba(0,0,0,0.6)',
                lineHeight: 1,
                zIndex: 1,
              }}>
                {str.name}
              </div>
              {nextOpen && !activeOpen && (
                <div style={{
                  ...zeroStyle('#22c55e', '3px solid white', '22px', 2),
                  boxShadow: '0 0 18px 6px rgba(34, 197, 94, 0.8)',
                }}>
                  0
                </div>
              )}
              {otherSpots.filter((spot) => spot.semi === 0 && Number(spot.string) === stringNumber).map((spot) => (
                <div
                  key={`ghost-open-${spot.string}`}
                  data-testid="other-string-dot"
                  style={{
                    ...zeroStyle('#93c5fd', '2px solid rgba(255,255,255,0.7)', '14px', 1),
                    width: '28px',
                    height: '28px',
                    opacity: 0.55,
                    color: '#0f172a',
                  }}
                >
                  {spot.finger}
                </div>
              ))}
              {activeOpen && (
                <div
                  data-testid="live-finger-dot"
                  style={{
                    ...zeroStyle('#ef4444', '4px solid white', '24px', 3),
                    boxShadow: '0 0 22px 8px rgba(239, 68, 68, 0.85)',
                  }}
                >
                  0
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>

      <div style={{
        width: `${BOARD_WIDTH}px`,
        height: `${BOARD_PX}px`,
        flex: '0 0 auto',
        zIndex: 1,
        background: 'linear-gradient(to bottom, #3a3a3a 0%, #262626 50%, #0f0f0f 100%)',
        position: 'relative',
        borderBottomLeftRadius: '15px',
        borderBottomRightRadius: '15px',
        boxShadow: '0 10px 30px rgba(0,0,0,0.6), inset 0 0 20px rgba(0,0,0,0.8), inset -2px 0 10px rgba(255,255,255,0.05)',
        borderLeft: '3px solid #505050',
        borderRight: '3px solid #0a0a0a',
      }}>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: `${NUT_PX}px`, boxSizing: 'border-box', backgroundColor: '#d4d4d8', borderBottom: '4px solid #111', zIndex: 4 }} />

        {stringData.map((str, idx) => (
          <div key={str.name} style={{
            position: 'absolute', left: `${(idx * 25) + 12.5}%`, top: 0, bottom: 0,
            width: '5px', backgroundColor: '#e2e8f0', transform: 'translateX(-50%)',
            boxShadow: '3px 0px 5px rgba(0,0,0,0.8)', zIndex: 2,
          }} />
        ))}

        {tapes.map((tape, idx) => (
          <React.Fragment key={tape.label}>
            <div
              data-testid="finger-tape"
              data-finger={idx + 1}
              style={{
                position: 'absolute', top: `${tape.top}px`, left: 0, right: 0, height: `${TAPE_PX}px`,
                backgroundColor: '#f8fafc', boxShadow: '0px 4px 8px rgba(0,0,0,0.7)', zIndex: 1,
              }}
            />
            <div
              data-testid="finger-tape-label"
              style={{
                position: 'absolute', top: `${tape.center}px`, left: '-150px', transform: 'translateY(-50%)',
                color: '#e2e8f0', fontSize: '22px', letterSpacing: '1px',
                fontFamily: '"Comic Sans MS", "Chalkboard SE", sans-serif', whiteSpace: 'nowrap',
              }}
            >
              {tape.label}
            </div>
          </React.Fragment>
        ))}

        {positionText && (
          <div
            data-testid="fingerboard-position"
            style={{
              position: 'absolute',
              right: '-108px',
              top: '8px',
              color: '#fde68a',
              fontWeight: 800,
              fontSize: '16px',
              whiteSpace: 'nowrap',
              textShadow: '0 1px 2px #000',
            }}
          >
            {positionText}
          </div>
        )}

        {otherSpots.filter((spot) => spot.semi > 0).map((spot) => (
          <React.Fragment key={`ghost-${spot.string}-${spot.semi}`}>
            <div
              data-testid="other-string-dot"
              data-other-string={spot.string}
              style={{
                position: 'absolute',
                left: getDotX(spot.string),
                top: `${yForSemitone(spot.semi)}px`,
                width: '28px',
                height: '28px',
                boxSizing: 'border-box',
                borderRadius: '50%',
                transform: 'translate(-50%, -50%)',
                backgroundColor: 'rgba(147, 197, 253, 0.55)',
                border: '2px solid rgba(255,255,255,0.65)',
                color: '#0f172a',
                fontWeight: 800,
                fontSize: String(spot.finger).length > 1 ? '11px' : '14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 6,
                pointerEvents: 'none',
              }}
            >
              {spot.finger}
            </div>
            <div
              data-testid="other-string-position"
              style={{
                position: 'absolute',
                left: `calc(${getDotX(spot.string)} + ${Number(spot.string) === 3 ? -18 : 18}px)`,
                top: `${yForSemitone(spot.semi)}px`,
                transform: Number(spot.string) === 3 ? 'translate(-100%, -50%)' : 'translate(0, -50%)',
                padding: '1px 5px',
                borderRadius: '8px',
                backgroundColor: 'rgba(15, 23, 42, 0.55)',
                color: '#e2e8f0',
                fontSize: '11px',
                fontWeight: 700,
                lineHeight: 1.2,
                whiteSpace: 'nowrap',
                zIndex: 6,
                pointerEvents: 'none',
              }}
            >
              {spot.positionLabel}
            </div>
          </React.Fragment>
        ))}

        {showNextNote && nextNote && nextNote.finger !== undefined && !isOpenNote(nextNote) && (
          <div style={{
            position: 'absolute', left: getDotX(nextNote.string), top: `${dotTop(nextNote)}px`,
            width: '42px', height: '42px', boxSizing: 'border-box', backgroundColor: '#22c55e', borderRadius: '50%',
            transform: 'translate(-50%, -50%)', boxShadow: '0 0 24px 8px rgba(34, 197, 94, 0.8)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'white', fontWeight: '900', fontSize: String(nextNote.finger).length > 1 ? '15px' : '24px', border: '3px solid white',
            transition: 'all 0.1s ease-in-out', zIndex: 9,
          }}>
            {nextNote.finger}
          </div>
        )}

        {showNextNote && nextNote && nextNote.finger !== undefined && !isOpenNote(nextNote) && (
          <div style={{
            position: 'absolute',
            ...pitchBadgePosition(nextNote),
            minWidth: '24px',
            padding: '3px 6px',
            borderRadius: '12px',
            backgroundColor: '#dcfce7',
            border: '2px solid #16a34a',
            color: '#166534',
            fontSize: '16px',
            lineHeight: 1,
            textAlign: 'center',
            boxShadow: '0 2px 6px rgba(0,0,0,0.4)',
            zIndex: 10,
            pointerEvents: 'none',
          }}>
            {nextNote.pitch?.replace(/[0-9]/g, '')}
          </div>
        )}

        {showActiveNote && activeNote && activeNote.finger !== undefined && !isOpenNote(activeNote) && (
          <div
            data-testid="live-finger-dot"
            style={{
              position: 'absolute', left: getDotX(activeNote.string), top: `${dotTop(activeNote)}px`,
              width: '48px', height: '48px', boxSizing: 'border-box', backgroundColor: '#ef4444', borderRadius: '50%',
              transform: 'translate(-50%, -50%)', boxShadow: '0 0 30px 12px rgba(239, 68, 68, 0.9)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'black', fontWeight: '900', fontSize: String(activeNote.finger).length > 1 ? '16px' : '26px', border: '4px solid white',
              transition: 'all 0.1s ease-in-out', zIndex: 10,
            }}
          >
            {activeNote.finger}
          </div>
        )}

        {showActiveNote && activeNote && activeNote.finger !== undefined && !isOpenNote(activeNote) && (
          <div style={{
            position: 'absolute',
            ...pitchBadgePosition(activeNote),
            minWidth: '24px',
            padding: '3px 6px',
            borderRadius: '12px',
            backgroundColor: '#fee2e2',
            border: '2px solid #dc2626',
            color: '#991b1b',
            fontSize: '16px',
            lineHeight: 1,
            textAlign: 'center',
            boxShadow: '0 2px 6px rgba(0,0,0,0.4)',
            zIndex: 11,
            pointerEvents: 'none',
          }}>
            {activeNote.pitch?.replace(/[0-9]/g, '')}
          </div>
        )}
      </div>
    </div>
  );
}
