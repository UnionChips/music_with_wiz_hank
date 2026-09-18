import React from 'react';

export default function ViolinFingerboard({ activeNote }) {
  const stringData = [
    { name: 'G', color: '#d97c7c' }, 
    { name: 'D', color: '#8bba8b' }, 
    { name: 'A', color: '#d99696' }, 
    { name: 'E', color: '#e6c27a' }, 
  ];

  const tapes = [
    { label: '1st finger', pos: '22%' },
    { label: '2nd finger', pos: '38%' },
    { label: '3rd finger', pos: '46%' }, 
    { label: '4th finger', pos: '62%' },
  ];

  const getDotX = (stringIndex) => {
    const visualIndex = 3 - stringIndex;
    return `${(visualIndex * 25) + 12.5}%`;
  };

  const getDotY = (finger) => {
    if (finger === 0) return '6%'; 
    const tapeIdx = finger - 1;
    if (tapeIdx >= 0 && tapeIdx < tapes.length) {
      return tapes[tapeIdx].pos;
    }
    return '0%';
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
              position: 'absolute', top: '22px', left: '50%', transform: 'translateX(-50%)',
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

        {/* Scaled Up Glowing Dot */}
        {activeNote && activeNote.finger !== undefined && (
          <div style={{
            position: 'absolute', left: getDotX(activeNote.string), top: getDotY(activeNote.finger),
            width: '48px', height: '48px', backgroundColor: '#eab308', borderRadius: '50%',
            transform: 'translate(-50%, -50%)', boxShadow: '0 0 30px 12px rgba(234, 179, 8, 0.9)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'black', fontWeight: '900', fontSize: '26px', border: '4px solid white',
            transition: 'all 0.1s ease-in-out', zIndex: 10
          }}>
            {activeNote.finger}
          </div>
        )}
      </div>
    </div>
  );
}