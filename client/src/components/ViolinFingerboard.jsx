import React from 'react';
import { semitonesAboveOpen } from '../songs/violinFingering';

export default function ViotinFingerboard({
  activeNote,
  nextNote,
  showActiveNote = true,
  showNextNote = true,
}) {
  const stringData = [
    { name: 'G', color: '#d97c7c' }, 
    { name: 'D', color: '#8bba8b' }, 
    { name: 'A', color: '#d99696' }, 
    { name: 'E', color: '#e6c27a' }, 
  ];

  const TAPE_PX = 12;
  const NUT_PX = 18;
  const OPEN_DOT = 40;
  // Top edge of each white tape. The dot and the side label use the tape's center.
  const tapeTops = [22, 38, 53, 62];
  const tapes = [
    { label: '1st finger', top: tapeTops[0] },
    { label: '2nd finger', top: tapeTops[1] },
    { label: '3rd finger', top: tapeTops[2] },
    { label: '4th finger', top: tapeTops[3] },
  ];

  const getDotX = (stringIndex) => {
    const visualIndex = 3 - stringIndex;
    return `${(visualIndex * 25) + 12.5}%`;
  };

  const tapeCenter = (index) => `calc(${tapeTops[index]}% + ${TAPE_PX / 2}px)`;

  // Whole fingers sit on a tape. Half-fingers sit halfway between the neighboring lines.
  // 0 open, 1 = 0.5, 2 = finger 1, 3 = finger 2, 4 = 2.5, 5 = 3, 6 = 3.5, 7 = 4.
  const yForSemitone = (semi) => {
    if (semi <= 0) return `${NUT_PX + OPEN_DOT / 2}px`;
    if (semi === 1) return `calc(${tapeTops[0] / 2}% + ${(NUT_PX + TAPE_PX / 2) / 2}px)`;
    if (semi === 2) return tapeCenter(0);
    if (semi === 3) return tapeCenter(1);
    if (semi === 4) return `calc(${(tapeTops[1] + tapeTops[2]) / 2}% + ${TAPE_PX / 2}px)`;
    if (semi === 5) return tapeCenter(2);
    if (semi === 6) return `calc(${(tapeTops[2] + tapeTops[3]) / 2}% + ${TAPE_PX / 2}px)`;
    if (semi === 7) return tapeCenter(3);
    const past = Math.min(28, (semi - 7) * 4);
    return `calc(${tapeTops[3] + past}% + ${TAPE_PX / 2}px)`;
  };

  const semiForFinger = (finger) => {
    const whole = { 0: 0, 1: 2, 2: 3, 3: 5, 4: 7 };
    if (whole[finger] != null) return whole[finger];
    const lower = Math.floor(finger);
    const upper = Math.ceil(finger);
    if (whole[lower] == null || whole[upper] == null) return null;
    return whole[lower] + (whole[upper] - whole[lower]) * (finger - lower);
  };

  const getDotY = (finger, pitch, stringIndex, reach) => {
    const reached = Number(reach);
    if (Number.isFinite(reached) && reached > 7) return yForSemitone(reached);
    const semi = semitonesAboveOpen(stringIndex, pitch);
    if (semi != null && semi >= 0) return yForSemitone(semi);
    const fromFinger = semiForFinger(Number(finger));
    if (fromFinger != null) return yForSemitone(fromFinger);
    return tapeCenter(0);
  };

  const isOpenNote = (note) => Number(note?.finger) === 0 && !(Number(note?.reach) > 7);

  const dotTop = (note) => getDotY(note.finger, note.pitch, note.string, note.reach);

  // Keep the pitch name beside the light so it does not cover a half-finger label.
  const pitchBadgePosition = (note) => {
    const onHighString = Number(note.string) === 0;
    return {
      left: `calc(${getDotX(note.string)} + ${onHighString ? -30 : 30}px)`,
      top: dotTop(note),
      transform: onHighString ? 'translate(-100%, -50%)' : 'translate(0, -50%)',
    };
  };

  const openOnString = (stringNumber, note, shown) => (
    shown && isOpenNote(note) && Number(note.string) === stringNumber
  );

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
      {/* Pegbox sits above the letter row so the letters can rest on the nut. */}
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

      {/* String letters sit above the nut. Their bottoms touch the nut's top edge. */}
      <div style={{
        position: 'relative',
        width: '220px',
        height: '54px',
        flex: '0 0 auto',
        overflow: 'visible',
      }}>
        {stringData.map((str) => {
          const stringNumber = 3 - stringData.indexOf(str);
          const activeOpen = openOnString(stringNumber, activeNote, showActiveNote);
          const nextOpen = openOnString(stringNumber, nextNote, showNextNote);
          return (
            <React.Fragment key={str.name}>
              {!activeOpen && !nextOpen && (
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
                }}>
                  {str.name}
                </div>
              )}
              {nextOpen && !activeOpen && (
                <div style={{
                  position: 'absolute',
                  left: getDotX(stringNumber),
                  bottom: 0,
                  transform: 'translateX(-50%)',
                  width: `${OPEN_DOT}px`,
                  height: `${OPEN_DOT}px`,
                  boxSizing: 'border-box',
                  borderRadius: '50%',
                  backgroundColor: '#22c55e',
                  border: '3px solid white',
                  color: 'white',
                  fontWeight: '900',
                  fontSize: '22px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 0 18px 6px rgba(34, 197, 94, 0.8)',
                  zIndex: 2,
                }}>
                  0
                </div>
              )}
              {activeOpen && (
                <div style={{
                  position: 'absolute',
                  left: getDotX(stringNumber),
                  bottom: 0,
                  transform: 'translateX(-50%)',
                  width: `${OPEN_DOT + 4}px`,
                  height: `${OPEN_DOT + 4}px`,
                  boxSizing: 'border-box',
                  borderRadius: '50%',
                  backgroundColor: '#ef4444',
                  border: '4px solid white',
                  color: 'black',
                  fontWeight: '900',
                  fontSize: '24px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 0 22px 8px rgba(239, 68, 68, 0.85)',
                  zIndex: 3,
                }}>
                  0
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Main ebony fingerboard. The nut is its top edge, flush with the letters. */}
      <div style={{
        width: '220px',
        height: '460px',
        flex: '0 0 auto',
        background: 'linear-gradient(to bottom, #3a3a3a 0%, #262626 50%, #0f0f0f 100%)',
        position: 'relative',
        borderBottomLeftRadius: '15px', borderBottomRightRadius: '15px',
        boxShadow: '0 10px 30px rgba(0,0,0,0.6), inset 0 0 20px rgba(0,0,0,0.8), inset -2px 0 10px rgba(255,255,255,0.05)',
        borderLeft: '3px solid #505050', borderRight: '3px solid #0a0a0a'
      }}>
        {/* Nut */}
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: `${NUT_PX}px`, boxSizing: 'border-box', backgroundColor: '#d4d4d8', borderBottom: '4px solid #111', zIndex: 4 }} />

        {/* Strings */}
        {stringData.map((str, idx) => (
          <div key={str.name} style={{
            position: 'absolute', left: `${(idx * 25) + 12.5}%`, top: 0, bottom: 0,
            width: '5px', backgroundColor: '#e2e8f0', transform: 'translateX(-50%)',
            boxShadow: '3px 0px 5px rgba(0,0,0,0.8)', zIndex: 2
          }} />
        ))}

        {/* Tapes and Labels */}
        {tapes.map((tape, idx) => (
          <React.Fragment key={idx}>
            <div style={{
              position: 'absolute', top: `${tape.top}%`, left: 0, right: 0, height: `${TAPE_PX}px`,
              backgroundColor: '#f8fafc', boxShadow: '0px 4px 8px rgba(0,0,0,0.7)', zIndex: 1
            }} />
            <div style={{
              position: 'absolute', top: `calc(${tape.top}% + ${TAPE_PX / 2}px)`, left: '-150px', transform: 'translateY(-50%)',
              color: '#e2e8f0', fontSize: '22px', letterSpacing: '1px',
              fontFamily: '"Comic Sans MS", "Chalkboard SE", sans-serif', whiteSpace: 'nowrap'
            }}>
              {tape.label}
            </div>
          </React.Fragment>
        ))}

        {showNextNote && nextNote && nextNote.finger !== undefined && !isOpenNote(nextNote) && (
          <div style={{
            position: 'absolute', left: getDotX(nextNote.string), top: dotTop(nextNote),
            width: '42px', height: '42px', boxSizing: 'border-box', backgroundColor: '#22c55e', borderRadius: '50%',
            transform: 'translate(-50%, -50%)', boxShadow: '0 0 24px 8px rgba(34, 197, 94, 0.8)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'white', fontWeight: '900', fontSize: String(nextNote.finger).length > 1 ? '15px' : '24px', border: '3px solid white',
            transition: 'all 0.1s ease-in-out', zIndex: 9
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

        {/* Scaled Up Glowing Dot */}
        {showActiveNote && activeNote && activeNote.finger !== undefined && !isOpenNote(activeNote) && (
          <div style={{
            position: 'absolute', left: getDotX(activeNote.string), top: dotTop(activeNote),
            width: '48px', height: '48px', boxSizing: 'border-box', backgroundColor: '#ef4444', borderRadius: '50%',
            transform: 'translate(-50%, -50%)', boxShadow: '0 0 30px 12px rgba(239, 68, 68, 0.9)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'black', fontWeight: '900', fontSize: String(activeNote.finger).length > 1 ? '16px' : '26px', border: '4px solid white',
            transition: 'all 0.1s ease-in-out', zIndex: 10
          }}>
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
