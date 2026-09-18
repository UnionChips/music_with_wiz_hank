import React, { useState, useEffect, useRef } from 'react';
import { playViolinNote } from '../audio/SoundEngine';
import ViolinFingerboard from './ViolinFingerboard';
import MusicScoreDisplay from './MusicScoreDisplay';

const CANVAS_W = 1680;
const CANVAS_H = 620;
const HIT_LINE_FRAC = 0.14;
const HIT_LINE_X = Math.round(CANVAS_W * HIT_LINE_FRAC);

const PITCH_MAP = {
  'G3': { string: 3, finger: 0 },
  'A3': { string: 3, finger: 1 },
  'B3': { string: 3, finger: 2 },
  'C4': { string: 3, finger: 3 },
  'D4': { string: 2, finger: 0 },
  'E4': { string: 2, finger: 1 },
  'F4': { string: 2, finger: 2 },
  'F#4':{ string: 2, finger: 2 },
  'G4': { string: 2, finger: 3 },
  'A4': { string: 1, finger: 0 },
  'B4': { string: 1, finger: 1 },
  'C5': { string: 1, finger: 2 },
  'C#5':{ string: 1, finger: 2 },
  'D5': { string: 1, finger: 3 },
  'E5': { string: 0, finger: 0 },
  'F5': { string: 0, finger: 1 },
  'F#5':{ string: 0, finger: 1 },
  'G5': { string: 0, finger: 2 },
  'A5': { string: 0, finger: 3 },
};

const normalizeNotes = (notes) => {
  if (!notes || notes.length === 0) return [];
  if (typeof notes[0] === 'object' && notes[0].pitch) return notes;

  return notes.map((pitch, index) => {
    const mapped = PITCH_MAP[pitch] || { string: 1, finger: 0 }; 
    return {
      id: `lib-note-${index}`,
      pitch: pitch,
      string: mapped.string,
      finger: mapped.finger,
      startTime: 1000 + (index * 1200), 
      duration: 800,
      lyric: pitch 
    };
  });
};

const DEFAULT_SONG = {
  title: "Take Me Out to the Ball Game",
  sectionLabel: "Chorus",
  notes: [
    { id: 1, string: 1, finger: 2, pitch: 'C5', startTime: 1000, duration: 1200, lyric: 'Take' },
    { id: 2, string: 2, finger: 3, pitch: 'C4', startTime: 2400, duration: 600, lyric: 'me' },
    { id: 3, string: 1, finger: 0, pitch: 'A4', startTime: 3200, duration: 800, lyric: 'out' },
    { id: 4, string: 2, finger: 2, pitch: 'F#4', startTime: 4200, duration: 600, lyric: 'to' },
    { id: 5, string: 2, finger: 3, pitch: 'G4', startTime: 5000, duration: 600, lyric: 'the' },
    { id: 6, string: 2, finger: 0, pitch: 'D4', startTime: 5800, duration: 1200, lyric: 'ball' },
    { id: 7, string: 1, finger: 1, pitch: 'B4', startTime: 7200, duration: 1600, lyric: 'game...' },
  ]
};

const drawGhostTail = (ctx, x, y, tailWidth, timestamp) => {
  if (tailWidth <= 0) return;
  const tailHeight = 18;
  const endX = x + tailWidth;
  const wave = Math.sin((timestamp / 180) + (x / 15)) * 4;

  ctx.save();
  ctx.shadowColor = '#eab308';
  ctx.shadowBlur = 10;
  const gradient = ctx.createLinearGradient(x, y, endX, y);
  gradient.addColorStop(0, 'rgba(234, 179, 8, 0.8)');
  gradient.addColorStop(0.6, 'rgba(234, 179, 8, 0.3)');
  gradient.addColorStop(1, 'rgba(234, 179, 8, 0.0)');

  ctx.beginPath();
  ctx.moveTo(x, y - tailHeight / 2);
  ctx.bezierCurveTo(x + tailWidth * 0.3, y - tailHeight / 2 + wave, x + tailWidth * 0.7, y, endX, y);
  ctx.bezierCurveTo(x + tailWidth * 0.7, y, x + tailWidth * 0.3, y + tailHeight / 2 - wave, x, y + tailHeight / 2);
  ctx.closePath();
  ctx.fillStyle = gradient;
  ctx.fill();
  ctx.restore();
};

export default function ViolinGuitarHero({ songData = DEFAULT_SONG, onBack }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [bpm, setBpm] = useState(72);
  const [volume, setVolume] = useState(80);
  const [activeNote, setActiveNote] = useState(null);
  const [currentLyric, setCurrentLyric] = useState("Ready to play...");
  
  const [pausedTime, setPausedTime] = useState(0);
  const canvasRef = useRef(null);
  const animFrameRef = useRef(null);
  const startTimeRef = useRef(null);
  const playedNotesRef = useRef(new Set());

  const handleTogglePlay = async () => {
    if (!isPlaying) {
      await playViolinNote('A4', 0.01); 
      startTimeRef.current = performance.now() - pausedTime;
      setIsPlaying(true);
    } else {
      setPausedTime(performance.now() - startTimeRef.current);
      setIsPlaying(false);
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    const notesList = normalizeNotes(songData?.notes || DEFAULT_SONG.notes);

    const render = (now) => {
      let elapsed = isPlaying ? now - startTimeRef.current : pausedTime;

      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

      // Background
      ctx.fillStyle = '#111115';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Violin Strings
      const stringYs = [120, 240, 360, 480];
      const stringNames = ['E', 'A', 'D', 'G'];

      stringYs.forEach((y, i) => {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(CANVAS_W, y);
        ctx.strokeStyle = '#333340';
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 20px sans-serif';
        ctx.fillText(stringNames[i], 30, y + 6);
      });

      // Target Hit Line with glow effect
      // Draw glow gradient around the hit line
      const hitLineGradient = ctx.createLinearGradient(HIT_LINE_X - 25, 0, HIT_LINE_X + 25, 0);
      hitLineGradient.addColorStop(0, 'rgba(234, 179, 8, 0)');
      hitLineGradient.addColorStop(0.5, 'rgba(234, 179, 8, 0.25)');
      hitLineGradient.addColorStop(1, 'rgba(234, 179, 8, 0)');
      ctx.fillStyle = hitLineGradient;
      ctx.fillRect(HIT_LINE_X - 25, 0, 50, CANVAS_H);
      
      // Draw the bright hit line with shadow
      ctx.beginPath();
      ctx.moveTo(HIT_LINE_X, 0);
      ctx.lineTo(HIT_LINE_X, CANVAS_H);
      ctx.strokeStyle = '#eab308';
      ctx.lineWidth = 4;
      ctx.shadowColor = 'rgba(234, 179, 8, 0.8)';
      ctx.shadowBlur = 20;
      ctx.stroke();
      ctx.shadowColor = 'transparent';

      // Render Notes
      const speed = 0.3 * (bpm / 72);

      notesList.forEach((note) => {
        const noteX = HIT_LINE_X + (note.startTime - elapsed) * speed;
        const noteY = stringYs[note.string];
        const tailWidth = (note.duration || 1000) * speed; 

        if (noteX > -tailWidth - 50 && noteX < CANVAS_W + 50) {
          drawGhostTail(ctx, noteX, noteY, tailWidth, now);

          // Yellow Note head
          ctx.beginPath();
          ctx.arc(noteX, noteY, 20, 0, Math.PI * 2);
          ctx.fillStyle = '#eab308';
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = '#ffffff';
          ctx.stroke();

          // Finger number popup inside the note
          ctx.fillStyle = '#000000';
          ctx.font = 'bold 16px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(note.finger !== undefined ? note.finger.toString() : "", noteX, noteY);
          
          // Enhanced Scrolling Lyrics
          if (note.lyric) {
            ctx.save();
            ctx.fillStyle = '#eab308';
            ctx.font = 'bold 26px sans-serif'; 
            ctx.shadowColor = 'rgba(0,0,0,0.8)';
            ctx.shadowBlur = 6;
            ctx.shadowOffsetX = 2;
            ctx.shadowOffsetY = 2;
            ctx.fillText(note.lyric, noteX, noteY - 40); 
            ctx.restore();
          }
        }

        // Trigger when crossing the hit line
        if (isPlaying && noteX <= HIT_LINE_X && !playedNotesRef.current.has(note.id)) {
          playedNotesRef.current.add(note.id);
          playViolinNote(note.pitch, (note.duration || 800) / 1000);
          
          setActiveNote(note);
          if (note.lyric) setCurrentLyric(note.lyric);
        }
      });

      animFrameRef.current = requestAnimationFrame(render);
    };

    animFrameRef.current = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, [isPlaying, bpm, songData, pausedTime]);

  const styles = {
    container: { display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', backgroundColor: '#1e1e24', minHeight: '100vh', color: 'white', fontFamily: 'sans-serif' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#2a2a35', padding: '15px 20px', borderRadius: '8px', boxShadow: '0 10px 30px -10px rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.1)' },
    controlsGroup: { display: 'flex', alignItems: 'center', gap: '25px' },
    buttonPrimary: { padding: '8px 20px', backgroundColor: isPlaying ? '#e11d48' : '#059669', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontSize: '16px', accentColor: '#059669' },
    buttonSecondary: { padding: '8px 15px', backgroundColor: '#475569', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', accentColor: '#059669' },
    mainSplit: { display: 'flex', gap: '20px', alignItems: 'stretch' },
    canvasWrapper: { flex: 2, backgroundColor: '#1a1a1a', borderRadius: '8px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', boxShadow: '0 10px 30px -10px rgba(0,0,0,0.5)' },
    simulatorWrapper: { 
      flex: 1.2, 
      minWidth: '500px', 
      backgroundColor: '#2a2a35', 
      padding: '50px 30px', 
      borderRadius: '8px', 
      border: '1px solid rgba(255,255,255,0.1)', 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      justifyContent: 'center', 
      position: 'relative',
      boxShadow: '0 10px 30px -10px rgba(0,0,0,0.5)'
    },
    bottomSection: { backgroundColor: '#2a2a35', padding: '20px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 10px 30px -10px rgba(0,0,0,0.5)' },
    lyricsBox: { marginTop: '15px', textAlign: 'center', padding: '15px', backgroundColor: '#18181b', borderRadius: '6px', boxShadow: '0 8px 20px -8px rgba(0,0,0,0.4)' },
    activePopup: { position: 'absolute', top: '20px', left: '20px', backgroundColor: '#eab308', color: 'black', padding: '8px 16px', borderRadius: '20px', fontWeight: 'bold', fontSize: '18px', boxShadow: '0 4px 12px rgba(0,0,0,0.5), 0 0 20px 4px rgba(234,179,8,0.3)', zIndex: 20 }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div style={{ fontWeight: 'bold', fontSize: '20px', color: '#e2e8f0', letterSpacing: '1px' }}>
          Wiz Hank Studio
        </div>
        
        <div style={styles.controlsGroup}>
          <button style={styles.buttonSecondary} onClick={onBack}>
            🎵 Change Song
          </button>

          <button style={styles.buttonPrimary} onClick={handleTogglePlay}>
            {isPlaying ? 'Pause' : 'Start Studio'}
          </button>
          
          <label style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            Tempo: <input type="range" min="40" max="160" value={bpm} onChange={(e) => setBpm(Number(e.target.value))} style={{ accentColor: '#059669', cursor: 'pointer' }} /> {bpm}
          </label>
          <label style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            Vol: <input type="range" min="0" max="100" value={volume} onChange={(e) => setVolume(Number(e.target.value))} style={{ accentColor: '#059669', cursor: 'pointer' }} /> {volume}%
          </label>
        </div>
        
        <button style={styles.buttonSecondary} onClick={() => document.documentElement.requestFullscreen()}>Fullscreen</button>
      </div>

      <div style={styles.mainSplit}>
        <div style={styles.canvasWrapper}>
          <canvas ref={canvasRef} width={CANVAS_W} height={CANVAS_H} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
        </div>
        
        <div style={styles.simulatorWrapper}>
          {activeNote && (
            <div style={styles.activePopup}>
              Finger: {activeNote.finger} | Pitch: {activeNote.pitch}
            </div>
          )}
          <div style={{ width: '100%', height: '100%', display: 'flex', justifyContent: 'center' }}>
            <ViolinFingerboard activeNote={activeNote} />
          </div>
        </div>
      </div>

      <div style={styles.bottomSection}>
        <div style={{ backgroundColor: '#fdf6e3', borderRadius: '4px', padding: '10px', boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.1)' }}>
          <MusicScoreDisplay 
            songData={songData} 
            isPlaying={isPlaying}
            bpm={bpm}
            pausedTime={pausedTime}
            startTime={startTimeRef.current}
          />
        </div>
        
        <div style={styles.lyricsBox}>
          <div style={{ color: '#eab308', fontWeight: 'bold', marginBottom: '8px' }}>
            {songData?.title || songData?.sectionLabel || "Practice Mode"}
          </div>
          <div style={{ fontSize: '24px', fontWeight: 'bold', letterSpacing: '1px' }}>
            {currentLyric}
          </div>
        </div>
      </div>
    </div>
  );
}