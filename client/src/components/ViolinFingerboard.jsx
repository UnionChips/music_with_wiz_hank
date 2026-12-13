import React from 'react';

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

  const secondPosition = activeNote?.position === 2 || nextNote?.position === 2;
  const tapes = secondPosition
    ? [
        { label: '1st finger', pos: '36%' },
        { label: '2nd finger', pos: '50%' },
        { label: '3rd finger', pos: '62%' },
        { label: '4th finger', pos: '74%' },
      ]
    : [
        { label: '1st finger', pos: '22%' },
        { label: '2nd finger', pos: '38%' },
        { label: '3rd finger', pos: '53%' },
        { label: '4th finger', pos: '62%' },
      ];

  const getDotX = (stringIndex) => {
    const visualIndex = 3 - stringIndex;
    return `${(visualIndex * 25) + 12.5}%`;
  };

  const getDotY = (finger, pitch, stringIndex, position) => {
    if (finger === 0) return '8%';
    const numericStringIndex = Number(stringIndex);
    // Keep markers just beyond the lower edge of each tape so they remain visible.
    // Low and high finger placements sit on opposite sides of their tape.
    // Second position sits about one finger higher than these first-position tapes.
    if (position !== 2) {
      if (numericStringIndex === 1 && ['A#4', 'Bb4'].includes(pitch)) return '18%';
      if (numericStringIndex === 1 && pitch === 'B4') return '26%';
      if (numericStringIndex === 1 && pitch === 'C5') return '30%';
      if (numericStringIndex === 1 && pitch === 'C#5') return '46%';
    }

    // Interpolate fractional fingers (such as F# half-finger) between tape edges.
    // Second position: finger 1 sits where first-position finger 2 sat.
    const markerPositions = position === 2 ? [6, 40, 55, 68, 78] : [6, 26, 42, 57, 66];
    const lowerFinger = Math.floor(finger);
    const upperFinger = Math.ceil(finger);
    if (lowerFinger >= 0 && upperFinger < markerPositions.length) {
      const fraction = finger - lowerFinger;
      return `${markerPositions[lowerFinger] + (markerPositions[upperFinger] - markerPositions[lowerFinger]) * fraction}%`;
    }
    return '0%';
  };

  const getPitchLabelY = (finger) => {
    if (finger <= 0) return '64px';
    const lower = Math.floor(finger);
    const upper = Math.ceil(finger);
    const lowerPos = parseFloat(tapes[Math.min(lower, 4) - 1]?.pos || '0');
    const upperPos = parseFloat(tapes[Math.min(upper, 4) - 1]?.pos || `${lowerPos}%`);
    return `${lowerPos + (upperPos - lowerPos) * (finger - lower)}%`;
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

        {secondPosition && (
          <div style={{
            position: 'absolute', top: '12%', left: '50%', transform: 'translateX(-50%)',
            color: '#f8fafc', fontWeight: '800', fontSize: '18px', letterSpacing: '0.04em',
            zIndex: 6, whiteSpace: 'nowrap',
          }}>
            2nd position
          </div>
        )}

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
            position: 'absolute', left: getDotX(nextNote.string), top: getDotY(nextNote.finger, nextNote.pitch, nextNote.string, nextNote.position),
            width: '42px', height: '42px', backgroundColor: '#22c55e', borderRadius: '50%',
            transform: 'translate(-50%, -50%)', boxShadow: '0 0 24px 8px rgba(34, 197, 94, 0.8)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'white', fontWeight: '900', fontSize: '24px', border: '3px solid white',
            transition: 'all 0.1s ease-in-out', zIndex: 9
          }}>
            {nextNote.finger}
          </div>
        )}

        {showNextNote && nextNote && nextNote.finger !== undefined && (
          <div style={{
            position: 'absolute',
            left: `calc(${getDotX(nextNote.string)} + 7%)`,
            top: getPitchLabelY(nextNote.finger),
            transform: 'translate(-50%, -100%)',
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
            position: 'absolute', left: getDotX(activeNote.string), top: getDotY(activeNote.finger, activeNote.pitch, activeNote.string, activeNote.position),
            width: '48px', height: '48px', backgroundColor: '#ef4444', borderRadius: '50%',
            transform: 'translate(-50%, -50%)', boxShadow: '0 0 30px 12px rgba(239, 68, 68, 0.9)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'black', fontWeight: '900', fontSize: '26px', border: '4px solid white',
            transition: 'all 0.1s ease-in-out', zIndex: 10
          }}>
            {activeNote.finger}
          </div>
        )}

        {showActiveNote && activeNote && activeNote.finger !== undefined && (
          <div style={{
            position: 'absolute',
            left: `calc(${getDotX(activeNote.string)} + 7%)`,
            top: getPitchLabelY(activeNote.finger),
            transform: 'translate(-50%, -100%)',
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
