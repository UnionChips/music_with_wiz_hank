import React, { useEffect, useRef } from 'react';

const STAFF_W = 1600;
const STAFF_H = 180;
const STAFF_TOP = 42.5;
const STAFF_BOTTOM = 102.5;
const HIT_LINE_FRAC = 0.14;
const HIT_LINE_X = Math.round(STAFF_W * HIT_LINE_FRAC);
const BASE_TEMPO_BPM = 72;

// Listed pitches keep their staff map. Any other pitch uses the letter and octave.
const PITCH_TO_Y = {
  'G3': 140, 'A3': 132.5, 'B3': 125,
  'C4': 117.5, // Needs ledger line below staff
  'D4': 110,   // Below bottom line
  'Db4': 110,
  'E4': 102.5, // Bottom line
  'F4': 95,  'F#4': 95,
  'G4': 87.5,
  'Gb4': 87.5,
  'A4': 80,
  'A#4': 80,
  'Ab4': 80,
  'B4': 72.5,  // Middle line
  'Bb4': 72.5,
  'C5': 65,  'C#5': 65,
  'D5': 57.5,
  'D#5': 57.5,
  'E5': 50,
  'F5': 42.5, 'F#5': 42.5, // Top line
  'G5': 35, 'A5': 27.5
};

const STAFF_LETTER_INDEX = { C: 0, D: 1, E: 2, F: 3, G: 4, A: 5, B: 6 };

const getPitchY = (pitch) => {
  if (PITCH_TO_Y[pitch] != null) return PITCH_TO_Y[pitch];
  const match = String(pitch || '').match(/^([A-G])([#b]?)(\d)$/);
  if (!match) return 72.5;
  const [, letter, , octaveText] = match;
  const octave = Number(octaveText);
  const diatonicIndex =
    (octave - 4) * 7 +
    STAFF_LETTER_INDEX[letter] -
    STAFF_LETTER_INDEX.E;
  return 102.5 - diatonicIndex * 7.5;
};

function staffLayout(notes) {
  let minY = STAFF_TOP;
  let maxY = STAFF_BOTTOM;
  for (const note of notes) {
    if (!note?.pitch || note.pitch === 'rest' || note.role === 'rest') continue;
    const y = getPitchY(note.pitch);
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
  }
  const shift = minY < 18 ? 18 - minY : 0;
  // Keep the lyric line under the lowest note head, including notes that
  // sit below the staff after a guitar octave drop.
  const lyricY = Math.max(142 + shift, maxY + shift + 36);
  const height = Math.max(STAFF_H, Math.ceil(lyricY + 36));
  return { shift, lyricY, height };
}

export default function MusicScoreDisplay({ songData, isPlaying, bpm, pausedTime, startTime, activeNote }) {
  const canvasRef = useRef(null);
  const animFrameRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const notesList = songData?.notes || [];
    const layout = staffLayout(notesList);
    const { shift, lyricY } = layout;
    canvas.height = layout.height;

    const render = (now) => {
      const elapsed = isPlaying
        ? ((now - startTime) * bpm) / BASE_TEMPO_BPM
        : pausedTime;
      const speed = 0.3;

      ctx.clearRect(0, 0, STAFF_W, canvas.height);

      // Draw standard 5-line Staff
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 2;
      const staffLines = [42.5, 57.5, 72.5, 87.5, 102.5].map((y) => y + shift);
      
      staffLines.forEach((y) => {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(STAFF_W, y);
        ctx.stroke();
      });

      // Draw Treble Clef Symbol (Simple Text fallback)
      ctx.fillStyle = 'black';
      ctx.font = '60px serif';
      ctx.fillText('𝄞', 20, 95 + shift);

      // Draw Hit Target Line for the Staff with glow
      // Draw glow gradient behind the hit line
      const glowGradient = ctx.createLinearGradient(HIT_LINE_X - 20, 0, HIT_LINE_X + 20, 0);
      glowGradient.addColorStop(0, 'rgba(234, 179, 8, 0)');
      glowGradient.addColorStop(0.5, 'rgba(234, 179, 8, 0.3)');
      glowGradient.addColorStop(1, 'rgba(234, 179, 8, 0)');
      ctx.fillStyle = glowGradient;
      ctx.fillRect(HIT_LINE_X - 20, 20, 40, 110);
      
      // Draw the bright hit line
      ctx.beginPath();
      ctx.moveTo(HIT_LINE_X, 20);
      ctx.lineTo(HIT_LINE_X, canvas.height - 20);
      ctx.strokeStyle = '#eab308';
      ctx.lineWidth = 3;
      ctx.shadowColor = 'rgba(234, 179, 8, 0.8)';
      ctx.shadowBlur = 15;
      ctx.stroke();
      ctx.shadowColor = 'transparent';

      // Render scrolling notes and lyrics
      notesList.forEach((note) => {
        const noteX = HIT_LINE_X + (note.startTime - elapsed) * speed;
        const noteY = getPitchY(note.pitch) + shift;

        if (noteX > -50 && noteX < STAFF_W + 50) {
          if (note.role === 'rest' || note.pitch === 'rest') {
            ctx.fillStyle = '#333333';
            ctx.font = 'bold 18px serif';
            ctx.textAlign = 'center';
            ctx.fillText('𝄽', noteX, 100);
            if (note.lyric) {
              ctx.font = 'bold 14px sans-serif';
              ctx.fillText(note.lyric, noteX, lyricY);
            }
            return;
          }
          // Highlight note if it passes the playhead
          const isPassed = noteX <= HIT_LINE_X;
          
          ctx.strokeStyle = '#000';
          ctx.lineWidth = 2;
          for (let ledger = STAFF_TOP + shift - 15; ledger >= noteY - 1; ledger -= 15) {
            ctx.beginPath();
            ctx.moveTo(noteX - 15, ledger);
            ctx.lineTo(noteX + 15, ledger);
            ctx.stroke();
          }
          for (let ledger = STAFF_BOTTOM + shift + 15; ledger <= noteY + 1; ledger += 15) {
            ctx.beginPath();
            ctx.moveTo(noteX - 15, ledger);
            ctx.lineTo(noteX + 15, ledger);
            ctx.stroke();
          }

          // Draw Note Head (Classic tilted oval)
          ctx.beginPath();
          ctx.ellipse(noteX, noteY, 9, 7, -Math.PI / 8, 0, Math.PI * 2);
          ctx.fillStyle = isPassed ? '#eab308' : '#000000';
          ctx.fill();

          const accidental = note.pitch.match(/^[A-G]([#b])/);
          if (accidental) {
            ctx.fillStyle = isPassed ? '#eab308' : '#000000';
            ctx.font = '18px serif';
            ctx.textAlign = 'center';
            ctx.fillText(accidental[1] === '#' ? '#' : 'b', noteX - 17, noteY + 6);
          }

          // Draw Note Stem (pointing up if below middle line, down if above)
          ctx.beginPath();
          if (noteY > 72.5 + shift) {
            // Stem goes UP on the right side
            ctx.moveTo(noteX + 8, noteY);
            ctx.lineTo(noteX + 8, noteY - 35);
          } else {
            // Stem goes DOWN on the left side
            ctx.moveTo(noteX - 8, noteY);
            ctx.lineTo(noteX - 8, noteY + 35);
          }
          ctx.lineWidth = 2;
          ctx.strokeStyle = isPassed ? '#eab308' : '#000000';
          ctx.stroke();

          // The score prints two verse lines over the same melody in places.
          if (note.lyric || note.lyric2) {
            ctx.fillStyle = isPassed ? '#eab308' : '#333333';
            ctx.font = 'bold 16px sans-serif';
            ctx.textAlign = 'center';
            if (note.lyric) ctx.fillText(note.lyric, noteX, lyricY);
            if (note.lyric2) ctx.fillText(note.lyric2, noteX, lyricY + 22);
          }
        }
      });

      animFrameRef.current = requestAnimationFrame(render);
    };

    // Kick off animation loop
    animFrameRef.current = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animFrameRef.current);
    
  }, [isPlaying, bpm, songData, pausedTime, startTime]);

  const layout = staffLayout(songData?.notes || []);

  return (
    <div style={{ width: '100%', overflow: 'hidden', backgroundColor: '#fffff8', position: 'relative' }}>
      {activeNote?.pitch && (
        <div
          aria-label={`Note ${activeNote.pitch.replace(/[0-9]/g, '')}`}
          style={{
            position: 'absolute',
            left: `${(HIT_LINE_X / STAFF_W) * 100}%`,
            top: `${((getPitchY(activeNote.pitch) + layout.shift) / layout.height) * 100}%`,
            transform: 'translate(-50%, -50%)',
            minWidth: '30px',
            padding: '4px 8px',
            borderRadius: '20px',
            backgroundColor: '#fff8df',
            border: '2px solid #eab308',
            color: '#292524',
            boxShadow: '0 4px 12px rgba(0,0,0,0.35)',
            textAlign: 'center',
            fontSize: '16px',
            fontWeight: '900',
            lineHeight: 1,
            pointerEvents: 'none',
            zIndex: 2,
            animation: 'notePopupPulse 1.2s ease-in-out infinite',
          }}
        >
          {activeNote.pitch.replace(/[0-9]/g, '')}
        </div>
      )}
      <style>{`@keyframes notePopupPulse { 0%, 100% { transform: translate(-50%, -50%) scale(1); box-shadow: 0 4px 12px rgba(0,0,0,0.35), 0 0 0 0 rgba(234,179,8,0.35); } 50% { transform: translate(-50%, -50%) scale(1.08); box-shadow: 0 4px 12px rgba(0,0,0,0.35), 0 0 18px 5px rgba(234,179,8,0.3); } }`}</style>
      <canvas 
        ref={canvasRef} 
        width={STAFF_W} 
        height={layout.height} 
        style={{ width: '100%', height: 'auto', display: 'block' }} 
      />
    </div>
  );
}
