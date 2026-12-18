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

  const tapes = [
    { label: '1st finger', pos: '22%' },
    { label: '2nd finger', pos: '38%' },
    { label: '3rd finger', pos: '53%' }, 
    { label: '4th finger', pos: '62%' },
  ];

  const getDotX = (stringIndex) => {
    const visualIndex = 3 - stringIndex;
    return `${(visualIndex * 25) + 12.5}%`;
  };

  // Physical spots for semitones 0–7. Same place on every string, so A-string
  // C# and D-string F# (both 4 semitones, finger 2.5) share one light.
  // 1 and 3 sit just before their tapes; 2 and 4 sit just after.
  const semitoneY = {
    0: 8,
    1: 18,
    2: 26,
    3: 30,
    4: 46,
    5: 57,
    6: 61.5,
    7: 66,
  };

  const yForSemitone = (semi) => {
    if (semitoneY[semi] != null) return semitoneY[semi];
    if (semi > 7) return Math.min(94, 66 + ((semi - 7) * 26) / 14);
    return null;
  };

  const getDotY = (finger, pitch, stringIndex, reach) => {
    if (Number.isFinite(reach) && reach > 7) {
      return `${yForSemitone(reach)}%`;
    }
    const semi = semitonesAboveOpen(stringIndex, pitch);
    const fromPitch = semi == null ? null : yForSemitone(semi);
    if (fromPitch != null) return `${fromPitch}%`;
    if (finger === 0) return '8%';

    // No pitch to measure: interpolate between the whole-step tapes.
    const markerPositions = [8, 26, 30, 57, 66];
    const lowerFinger = Math.floor(finger);
    const upperFinger = Math.ceil(finger);
    if (lowerFinger >= 0 && upperFinger < markerPositions.length) {
      const fraction = finger - lowerFinger;
      return `${markerPositions[lowerFinger] + (markerPositions[upperFinger] - markerPositions[lowerFinger]) * fraction}%`;
    }
    return '0%';
  };

  // Keep the pitch name beside the light so it does not cover a half-finger label.
  const pitchBadgePosition = (note) => {
    const onHighString = Number(note.string) === 0;
    return {
      left: `calc(${getDotX(note.string)} + ${onHighString ? -8 : 30}px)`,
      top: getDotY(note.finger, note.pitch, note.string, note.reach),
      transform: onHighString ? 'translate(-100%, -50%)' : 'translate(0, -50%)',
    };
  };

  return (
    <div style={{
      width: '100%',
      height: '100%',
      minHeight: '550px',
      display: 'flex',
      justifyContent: 'center',
      position: 'relative',
      paddingTop: '80px',
      fontFamily: 'sans-serif'
    }}>
      {/* Pegbox Mockup */}
      <div style={{
        position: 'absolute', top: '10px', left: '50%', transform: 'translateX(-50%)',
        width: '120px', height: '80px', backgroundColor: '#8b4513',
        borderTopLeftRadius: '30px', borderTopRightRadius: '30px',
        border: '4px solid #5c2e0b', borderBottom: 'none',
        boxShadow: 'inset 0 10px 15px rgba(0,0,0,0.5)'
      }}>
         <div style={{ position: 'absolute', left: '-22px', top: '20px', width: '26px', height: '18px', backgroundColor: '#111', borderRadius: '8px' }} />
         <div style={{ position: 'absolute', right: '-22px', top: '20px', width: '26px', height: '18px', backgroundColor: '#111', borderRadius: '8px' }} />
         <div style={{ position: 'absolute', left: '-22px', top: '50px', width: '26px', height: '18px', backgroundColor: '#111', borderRadius: '8px' }} />
         <div style={{ position: 'absolute', right: '-22px', top: '50px', width: '26px', height: '18px', backgroundColor: '#111', borderRadius: '8px' }} />
      </div>

      {/* Main Ebony Fingerboard - Made significantly wider (220px) */}
      <div style={{
        width: '220px', 
        height: '100%',
        background: 'linear-gradient(to bottom, #3a3a3a 0%, #262626 50%, #0f0f0f 100%)',
        position: 'relative',
        borderBottomLeftRadius: '15px', borderBottomRightRadius: '15px',
        boxShadow: '0 10px 30px rgba(0,0,0,0.6), inset 0 0 20px rgba(0,0,0,0.8), inset -2px 0 10px rgba(255,255,255,0.05)',
        borderLeft: '3px solid #505050', borderRight: '3px solid #0a0a0a'
      }}>
        {/* Nut */}
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '14px', backgroundColor: '#d4d4d8', borderBottom: '4px solid #111' }} />

        {/* Strings */}
        {stringData.map((str, idx) => (
          <div key={str.name} style={{
            position: 'absolute', left: `${(idx * 25) + 12.5}%`, top: 0, bottom: 0,
            width: '5px', backgroundColor: '#e2e8f0', transform: 'translateX(-50%)',
            boxShadow: '3px 0px 5px rgba(0,0,0,0.8)', zIndex: 2
          }}>
            <div style={{
            position: 'absolute', left: '50%', transform: 'translateX(-50%)',
              top: '22px',
              backgroundColor: str.color, color: 'black', fontWeight: '900', fontSize: '22px',
              padding: '8px 12px', borderRadius: '8px', zIndex: 5, boxShadow: '0 4px 6px rgba(0,0,0,0.6)'
            }}>
              {str.name}
            </div>
          </div>
        ))}

        {/* Tapes and Labels */}
        {tapes.map((tape, idx) => (
          <React.Fragment key={idx}>
            <div style={{
              position: 'absolute', top: tape.pos, left: 0, right: 0, height: '12px',
              backgroundColor: '#f8fafc', boxShadow: '0px 4px 8px rgba(0,0,0,0.7)', zIndex: 1
            }} />
            <div style={{
              position: 'absolute', top: tape.pos, left: '-150px', transform: 'translateY(-50%)',
              color: '#e2e8f0', fontSize: '22px', letterSpacing: '1px',
              fontFamily: '"Comic Sans MS", "Chalkboard SE", sans-serif', whiteSpace: 'nowrap'
            }}>
              {tape.label}
            </div>
          </React.Fragment>
        ))}

        {showNextNote && nextNote && nextNote.finger !== undefined && (
          <div style={{
            position: 'absolute', left: getDotX(nextNote.string), top: getDotY(nextNote.finger, nextNote.pitch, nextNote.string, nextNote.reach),
            width: '42px', height: '42px', backgroundColor: '#22c55e', borderRadius: '50%',
            transform: 'translate(-50%, -50%)', boxShadow: '0 0 24px 8px rgba(34, 197, 94, 0.8)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'white', fontWeight: '900', fontSize: String(nextNote.finger).length > 1 ? '15px' : '24px', border: '3px solid white',
            transition: 'all 0.1s ease-in-out', zIndex: 9
          }}>
            {nextNote.finger}
          </div>
        )}

        {showNextNote && nextNote && nextNote.finger !== undefined && (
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
        {showActiveNote && activeNote && activeNote.finger !== undefined && (
          <div style={{
            position: 'absolute', left: getDotX(activeNote.string), top: getDotY(activeNote.finger, activeNote.pitch, activeNote.string, activeNote.reach),
            width: '48px', height: '48px', backgroundColor: '#ef4444', borderRadius: '50%',
            transform: 'translate(-50%, -50%)', boxShadow: '0 0 30px 12px rgba(239, 68, 68, 0.9)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'black', fontWeight: '900', fontSize: String(activeNote.finger).length > 1 ? '16px' : '26px', border: '4px solid white',
            transition: 'all 0.1s ease-in-out', zIndex: 10
          }}>
            {activeNote.finger}
          </div>
        )}

        {showActiveNote && activeNote && activeNote.finger !== undefined && (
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
