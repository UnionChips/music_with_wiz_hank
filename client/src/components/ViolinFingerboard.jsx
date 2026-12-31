import React, { useEffect, useState } from 'react';
import { semitonesAboveOpen } from '../songs/violinFingering';
import { prefersReducedMotion } from '../songs/smokeAssets';
import { SMOKE_CROSSFADE_MS } from '../songs/hankTalking';
import SmokeFill from './SmokeFill';
import ViotinHeadstock from './ViotinHeadstock';

const BASE_BOARD = 460;
const TAPE_PX = 12;
const NUT_PX = 18;
const OPEN_DOT = 40;
const TAPE_TOPS = [22, 38, 53, 62].map((pct) => (pct / 100) * BASE_BOARD);

function useReducedMotion() {
  const [reduced, setReduced] = useState(() => prefersReducedMotion());
  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  return reduced;
}

export default function ViotinFingerboard({
  activeNote,
  nextNote,
  showActiveNote = true,
  showNextNote = true,
  instrument = 'viotin',
  hankTalking = false,
}) {
  const reducedMotion = useReducedMotion();
  const smokeFade = `${SMOKE_CROSSFADE_MS}ms ease`;
  const liveBorder = hankTalking ? '4px solid #86efac' : '4px solid #fde68a';
  const liveGlow = hankTalking
    ? '0 0 22px 8px rgba(34, 197, 94, 0.9)'
    : '0 0 22px 8px rgba(234, 179, 8, 0.9)';
  const fingerInk = hankTalking
    ? {
        color: '#f8fafc',
        WebkitTextStroke: '3px #052e16',
        paintOrder: 'stroke fill',
        textShadow: '0 0 2px #052e16',
      }
    : {
        color: '#1c1917',
        WebkitTextStroke: '3px #fff8df',
        paintOrder: 'stroke fill',
        textShadow: '0 0 2px #fff8df',
      };
  const stringData = [
    { name: 'G', color: '#d97c7c' },
    { name: 'D', color: '#8bba8b' },
    { name: 'A', color: '#d99696' },
    { name: 'E', color: '#e6c27a' },
  ];

  const OPEN_DROP = Math.round(0.2 * (TAPE_TOPS[1] - TAPE_TOPS[0]));
  const tapes = [
    { label: '1st finger', top: TAPE_TOPS[0] },
    { label: '2nd finger', top: TAPE_TOPS[1] },
    { label: '3rd finger', top: TAPE_TOPS[2] },
    { label: '4th finger', top: TAPE_TOPS[3] },
  ];

  const getDotX = (stringIndex) => {
    const visualIndex = 3 - stringIndex;
    return `${(visualIndex * 25) + 12.5}%`;
  };

  const semiForFinger = (finger) => {
    const whole = { 0: 0, 1: 2, 2: 3, 3: 5, 4: 7 };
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

  const shownSemis = [activeNote, nextNote]
    .filter((note) => note && note.finger !== undefined)
    .map(semiOf);
  const maxSemi = Math.max(7, ...shownSemis, 0);
  const BOARD_PX = BASE_BOARD + Math.max(0, maxSemi - 7) * 22;

  const yForSemitone = (semi) => {
    if (semi <= 0) return NUT_PX + OPEN_DOT / 2;
    if (semi === 1) return (TAPE_TOPS[0] + NUT_PX + TAPE_PX / 2) / 2;
    if (semi === 2) return TAPE_TOPS[0] + TAPE_PX / 2;
    if (semi === 3) return TAPE_TOPS[1] + TAPE_PX / 2;
    if (semi === 4) return (TAPE_TOPS[1] + TAPE_TOPS[2]) / 2 + TAPE_PX / 2;
    if (semi === 5) return TAPE_TOPS[2] + TAPE_PX / 2;
    if (semi === 6) return (TAPE_TOPS[2] + TAPE_TOPS[3]) / 2 + TAPE_PX / 2;
    if (semi === 7) return TAPE_TOPS[3] + TAPE_PX / 2;
    return TAPE_TOPS[3] + TAPE_PX / 2 + (semi - 7) * 22;
  };

  const getDotY = (finger, pitch, stringIndex, reach) => {
    const reached = Number(reach);
    if (Number.isFinite(reached) && reached > 7) return yForSemitone(reached);
    const semi = semitonesAboveOpen(stringIndex, pitch);
    if (semi != null && semi >= 0) return yForSemitone(semi);
    const fromFinger = semiForFinger(Number(finger));
    if (fromFinger != null) return yForSemitone(fromFinger);
    return TAPE_TOPS[0] + TAPE_PX / 2;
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
    ? `Pos ${positionNote.positionMark}${positionNote.shift ? ' · shift' : ''}`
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
        <ViotinHeadstock hankTalking={hankTalking} />
      )}

      <div style={{
        position: 'relative',
        width: '220px',
        height: '54px',
        flex: '0 0 auto',
        overflow: 'visible',
        zIndex: 6,
      }}>
        {stringData.map((str) => {
          const stringNumber = 3 - stringData.indexOf(str);
          const activeOpen = openOnString(stringNumber, activeNote, showActiveNote);
          const nextOpen = openOnString(stringNumber, nextNote, showNextNote);
          const zeroStyle = (live, color, border, fontSize, zIndex) => ({
            position: 'absolute',
            left: getDotX(stringNumber),
            bottom: `${-OPEN_DROP}px`,
            transform: 'translateX(-50%)',
            width: `${OPEN_DOT}px`,
            height: `${OPEN_DOT}px`,
            boxSizing: 'border-box',
            borderRadius: '50%',
            overflow: 'hidden',
            backgroundColor: live ? (hankTalking ? '#052e16' : '#3f2a08') : color,
            border: live ? (hankTalking ? '3px solid #86efac' : '4px solid #fde68a') : border,
            boxShadow: live ? liveGlow : undefined,
            color: live ? fingerInk.color : (color === '#ef4444' ? 'black' : 'white'),
            fontWeight: '900',
            fontSize,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex,
            transition: `border-color ${smokeFade}, box-shadow ${smokeFade}, background-color ${smokeFade}`,
            ...(live ? fingerInk : {}),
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
                  ...zeroStyle(false, '#22c55e', '3px solid white', '22px', 2),
                  boxShadow: '0 0 18px 6px rgba(34, 197, 94, 0.8)',
                }}>
                  0
                </div>
              )}
              {activeOpen && (
                <div
                  data-testid="live-finger-dot"
                  data-note-smoke={hankTalking ? 'green' : 'gold'}
                  style={{
                    ...zeroStyle(true, '#3f2a08', '4px solid #fde68a', '24px', 3),
                  }}
                >
                  <SmokeFill talking={hankTalking} reduced={reducedMotion} />
                  <span style={{ position: 'relative', zIndex: 1 }}>0</span>
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>

      <div style={{
        width: '220px',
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
          <React.Fragment key={idx}>
            <div style={{
              position: 'absolute', top: `${tape.top}px`, left: 0, right: 0, height: `${TAPE_PX}px`,
              backgroundColor: '#f8fafc', boxShadow: '0px 4px 8px rgba(0,0,0,0.7)', zIndex: 1,
            }} />
            <div style={{
              position: 'absolute', top: `${tape.top + TAPE_PX / 2}px`, left: '-150px', transform: 'translateY(-50%)',
              color: '#e2e8f0', fontSize: '22px', letterSpacing: '1px',
              fontFamily: '"Comic Sans MS", "Chalkboard SE", sans-serif', whiteSpace: 'nowrap',
            }}>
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
            data-note-smoke={hankTalking ? 'green' : 'gold'}
            style={{
              position: 'absolute', left: getDotX(activeNote.string), top: `${dotTop(activeNote)}px`,
              width: '48px', height: '48px', boxSizing: 'border-box', borderRadius: '50%',
              overflow: 'hidden',
              transform: 'translate(-50%, -50%)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: '900', fontSize: String(activeNote.finger).length > 1 ? '16px' : '26px',
              border: liveBorder,
              boxShadow: liveGlow,
              backgroundColor: hankTalking ? '#052e16' : '#3f2a08',
              transition: `border-color ${smokeFade}, box-shadow ${smokeFade}, background-color ${smokeFade}`,
              zIndex: 10,
              ...fingerInk,
            }}
          >
            <SmokeFill talking={hankTalking} reduced={reducedMotion} />
            <span style={{ position: 'relative', zIndex: 1 }}>{activeNote.finger}</span>
          </div>
        )}

        {showActiveNote && activeNote && activeNote.finger !== undefined && !isOpenNote(activeNote) && (
          <div style={{
            position: 'absolute',
            ...pitchBadgePosition(activeNote),
            minWidth: '24px',
            padding: '3px 6px',
            borderRadius: '12px',
            backgroundColor: '#fef3c7',
            border: '2px solid #d97706',
            color: '#92400e',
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
