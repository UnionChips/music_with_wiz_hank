import React from 'react';

export default function MusicScoreDisplay({ activeNote }) {
  // Strict Music Theory Staff Placement Table mapping pitches to Y-axis positions
  const staffPositions = {
    'E5': 0,    // Top Line
    'D5': 12.5, // Space 1
    'C5': 25,   // Line 2
    'B4': 37.5, // Space 2
    'A4': 50,   // Line 3
    'G4': 62.5, // Space 3
    'F4': 75,   // Line 4
    'E4': 87.5  // Bottom Line
  };

  // Safe fallback if note description lacks octave data
  const lookupKey = activeNote ? `${activeNote.note}${activeNote.string === 'E' && activeNote.finger !== '4' ? '5' : '4'}` : 'A4';
  const targetTopPercentage = staffPositions[lookupKey] !== undefined ? staffPositions[lookupKey] : 50;

  return (
    <div className="w-100 mt-4 p-4 rounded-4 text-white" style={{ background: '#1c1613', border: '1px solid #3c2f2f' }}>
      <h6 className="text-start text-uppercase tracking-widest small mb-4" style={{ color: '#a89a93', fontSize: '11px' }}>🎵 Live Sheet Music Notation</h6>
      
      <div className="d-flex justify-content-center align-items-center py-5 bg-black rounded-3 border border-dark position-relative shadow-inner" style={{ minHeight: '140px' }}>
        
        {/* Five Staff Lines Block */}
        <div className="w-75 position-relative d-flex flex-column justify-content-between" style={{ height: '60px' }}>
          {[1, 2, 3, 4, 5].map((line) => (
            <div key={line} className="w-100" style={{ height: '2px', backgroundColor: 'rgba(168, 154, 147, 0.35)' }}></div>
          ))}

          {/* Treble Clef Signifier */}
          <div className="position-absolute start-0 top-50 translate-middle-y fw-bold ps-2" style={{ color: '#d4af37', fontSize: '50px', transform: 'translateY(-55%)' }}>
            𝄞
          </div>

          {/* Theory-Accurate Active Floating Note Head */}
          {activeNote && (
            <div 
              className="position-absolute rounded-circle d-flex align-items-center justify-content-center fw-bold text-white shadow"
              style={{
                left: '50%',
                top: `${targetTopPercentage}%`, 
                width: '24px',
                height: '18px',
                background: '#3b82f6',
                border: '1px solid #fff',
                transform: 'translate(-50%, -50%) rotate(-15deg)',
                fontSize: '11px',
                boxShadow: '0 0 15px rgba(59, 130, 246, 0.8)',
                zIndex: 10
              }}
            >
              {/* Counter-rotate text label */}
              <span style={{ transform: 'rotate(15deg)' }}>{activeNote.note}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}