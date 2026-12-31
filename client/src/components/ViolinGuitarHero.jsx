import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { DEFAULT_VOLUME_PERCENT, playViolinNote, resumeAudio, setMasterVolume, stopAllNotes } from '../audio/SoundEngine';
import ViolinFingerboard from './ViolinFingerboard';
import MusicScoreDisplay from './MusicScoreDisplay';
import AskWizHank from './AskWizHank';
import SongTutorialGuide from './SongTutorialGuide';
import { SheetMusicModal, SheetThumbnail } from './SheetMusic';
import { rangeForStep } from '../songs/lessonPractice';
import { buildScaleNotes } from '../songs/scaleLoop';
import { PITCH_MAP, applyPositionMode } from '../songs/violinFingering';
import {
  SMOKY_GOLD_NOTE,
  SMOKY_GOLD_NOTE_STILL,
  SMOKY_GREEN_ORB,
  SMOKY_GREEN_ORB_STILL,
  prefersReducedMotion,
  smokeSrc,
} from '../songs/smokeAssets';
import { SMOKE_CROSSFADE_MS, readHankTalkingQuery } from '../songs/hankTalking';
import SmokeFill from './SmokeFill';
import { blurPlaybackControl, spacebarTogglesPlayback } from '../songs/playbackKeys';
import { collapseRestTime, isRestNote } from '../songs/runnerTimeline';

const CANVAS_W = 1680;
const CANVAS_H = 620;
const HIT_LINE_FRAC = 0.14;
const HIT_LINE_X = Math.round(CANVAS_W * HIT_LINE_FRAC);
const BASE_TEMPO_BPM = 72;
const NOTE_PX_PER_MS = 0.3;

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
    // C4 sits below open D, so this placeholder string cannot be played in first position.
    { id: 2, string: 2, finger: 3, pitch: 'C4', startTime: 2400, duration: 600, lyric: 'me' },
    { id: 3, string: 1, finger: 0, pitch: 'A4', startTime: 3200, duration: 800, lyric: 'out' },
    { id: 4, string: 2, finger: 2.5, pitch: 'F#4', startTime: 4200, duration: 600, lyric: 'to' },
    { id: 5, string: 2, finger: 3, pitch: 'G4', startTime: 5000, duration: 600, lyric: 'the' },
    { id: 6, string: 2, finger: 0, pitch: 'D4', startTime: 5800, duration: 1200, lyric: 'ball' },
    { id: 7, string: 1, finger: 1, pitch: 'B4', startTime: 7200, duration: 1600, lyric: 'game...' },
  ]
};

const sectionAtPlayhead = (song, playhead) => {
  const sections = song?.sections || [];
  const notes = song?.notes || [];
  if (!sections.length) return null;
  const active = [...notes].reverse().find((note) => (note.startTime || 0) <= playhead);
  const noteId = active?.id ?? notes[0]?.id;
  let current = sections[0];
  if (noteId == null) return current;
  for (const section of sections) {
    if (Number(section.startNote) <= Number(noteId)) current = section;
  }
  return current;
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

export default function ViotinGuitarHero({ songData = DEFAULT_SONG, onBack }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [bpm, setBpm] = useState(() => {
    const tempo = Number(songData?.defaultTempo);
    return Number.isFinite(tempo) && tempo > 0 ? tempo : 72;
  });
  const songId = songData?.id;
  const songTempo = Number(songData?.defaultTempo);
  useEffect(() => {
    if (Number.isFinite(songTempo) && songTempo > 0) setBpm(songTempo);
  }, [songId, songTempo]);
  const [volume, setVolume] = useState(DEFAULT_VOLUME_PERCENT);
  const [activeNote, setActiveNote] = useState(null);
  const [showLiveFingerboardNote, setShowLiveFingerboardNote] = useState(true);
  const [showNextFingerboardNote, setShowNextFingerboardNote] = useState(true);
  const [currentLyric, setCurrentLyric] = useState(
    songData?.notes?.some((note) => note.role === 'guide-tone')
      ? 'guide tones, not the melody'
      : 'Ready to play...'
  );
  
  const [pausedTime, setPausedTime] = useState(0);
  const [playhead, setPlayhead] = useState(0);
  const [loopOn, setLoopOn] = useState(false);
  const [activeStepId, setActiveStepId] = useState(null);
  const [scaleOn, setScaleOn] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [positionMode, setPositionMode] = useState('first');
  const [reducedMotion, setReducedMotion] = useState(() => prefersReducedMotion());
  const [tutorTalking, setTutorTalking] = useState(false);
  const [previewTalking, setPreviewTalking] = useState(() => readHankTalkingQuery());
  const hankTalking = previewTalking || tutorTalking;
  const hankTalkingRef = useRef(hankTalking);
  hankTalkingRef.current = hankTalking;
  const smokeMixRef = useRef(hankTalking ? 1 : 0);
  const smokeMixFromRef = useRef(smokeMixRef.current);
  const smokeMixTargetRef = useRef(smokeMixRef.current);
  const smokeMixAtRef = useRef(0);
  const goldSmokeRef = useRef(null);
  const greenSmokeRef = useRef(null);
  const activeNoteIdRef = useRef(null);
  const canvasRef = useRef(null);
  const animFrameRef = useRef(null);
  const startTimeRef = useRef(null);
  const playedNotesRef = useRef(new Set());
  const lastPlayheadUpdateRef = useRef(0);
  const isScrubbingRef = useRef(false);
  const loopRef = useRef(null);
  const stepRangeRef = useRef(null);
  const elapsedRef = useRef(0);
  const highwayDragRef = useRef(null);
  const suppressClickRef = useRef(false);
  const resumeAfterScaleRef = useRef(null);

  const hasHigherPositions = Boolean(songData?.notes?.some((note) => note.higher));
  const songNotes = useMemo(
    () => collapseRestTime(normalizeNotes(songData?.notes || DEFAULT_SONG.notes))
      .map((note) => applyPositionMode(note, positionMode)),
    [songData, positionMode],
  );
  const scaleNotes = useMemo(
    () => buildScaleNotes(songData?.key, (pitch) => PITCH_MAP[pitch]),
    [songData?.key],
  );
  const notesForTimeline = scaleOn ? scaleNotes : songNotes;
  const timelineDuration = Math.max(1, ...notesForTimeline.map((note) => (note.startTime || 0) + (note.duration || 0)));
  const displaySong = useMemo(
    () => (scaleOn ? { ...songData, notes: scaleNotes } : { ...songData, notes: songNotes }),
    [scaleOn, songData, scaleNotes, songNotes],
  );
  const nextNote = [...notesForTimeline]
    .sort((left, right) => left.startTime - right.startTime)
    .find((note) => !playedNotesRef.current.has(note.id));
  activeNoteIdRef.current = activeNote?.id ?? null;

  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    setActiveNote((current) => {
      if (!current) return current;
      return notesForTimeline.find((note) => note.id === current.id) || current;
    });
  }, [notesForTimeline]);

  useEffect(() => {
    setMasterVolume(volume);
  }, [volume]);

  useEffect(() => {
    const stopScrubbing = () => {
      isScrubbingRef.current = false;
    };

    window.addEventListener('pointerup', stopScrubbing);
    window.addEventListener('pointercancel', stopScrubbing);
    return () => {
      window.removeEventListener('pointerup', stopScrubbing);
      window.removeEventListener('pointercancel', stopScrubbing);
    };
  }, []);

  const seekTo = (rawTime) => {
    const nextTime = Math.min(Math.max(0, rawTime), timelineDuration);
    elapsedRef.current = nextTime;
    setPlayhead(nextTime);
    if (isPlaying) {
      startTimeRef.current = performance.now() - (nextTime * BASE_TEMPO_BPM) / bpm;
    } else {
      setPausedTime(nextTime);
    }
    playedNotesRef.current = new Set(
      notesForTimeline.filter((note) => note.startTime <= nextTime).map((note) => note.id),
    );
    const sounding = [...notesForTimeline].reverse().find((note) => (
      note.pitch !== 'rest'
      && note.role !== 'rest'
      && note.startTime <= nextTime
      && note.startTime + (note.duration || 0) > nextTime
    ));
    setActiveNote(sounding || null);
    const lyricNote = [...notesForTimeline].reverse().find((note) => (
      note.startTime <= nextTime && (note.lyric || note.lyric2)
    ));
    if (lyricNote) {
      setCurrentLyric([lyricNote.lyric, lyricNote.lyric2].filter(Boolean).join(' / '));
    }
  };

  const handleSeek = (event) => {
    seekTo(Number(event.target.value));
  };

  const currentElapsed = () => (
    isPlaying && startTimeRef.current != null
      ? ((performance.now() - startTimeRef.current) * bpm) / BASE_TEMPO_BPM
      : elapsedRef.current
  );

  const onHighwayPointerDown = (event) => {
    if (event.button != null && event.button !== 0) return;
    highwayDragRef.current = {
      pointerId: event.pointerId,
      originX: event.clientX,
      lastX: event.clientX,
      moved: false,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onHighwayPointerMove = (event) => {
    const drag = highwayDragRef.current;
    if (!drag || event.pointerId !== drag.pointerId) return;
    const travel = event.clientX - drag.originX;
    if (!drag.moved && Math.abs(travel) < 6) return;
    drag.moved = true;
    suppressClickRef.current = true;
    isScrubbingRef.current = true;
    const canvas = canvasRef.current;
    const rect = canvas ? canvas.getBoundingClientRect() : null;
    const scale = rect && rect.width > 0 ? CANVAS_W / rect.width : 1;
    const dx = event.clientX - drag.lastX;
    drag.lastX = event.clientX;
    seekTo(currentElapsed() + (-(dx * scale) / NOTE_PX_PER_MS));
  };

  const onHighwayPointerUp = (event) => {
    const drag = highwayDragRef.current;
    if (!drag || event.pointerId !== drag.pointerId) return;
    highwayDragRef.current = null;
    if (drag.moved) {
      isScrubbingRef.current = false;
      setPausedTime(elapsedRef.current);
    }
  };

  const setTempo = (nextBpm) => {
    if (isPlaying && startTimeRef.current !== null) {
      const now = performance.now();
      const elapsed = ((now - startTimeRef.current) * bpm) / BASE_TEMPO_BPM;
      startTimeRef.current = now - (elapsed * BASE_TEMPO_BPM) / nextBpm;
      setPausedTime(elapsed);
    }
    setBpm(nextBpm);
  };

  const handleTempoChange = (event) => {
    setTempo(Number(event.target.value));
  };

  const toggleLoop = () => {
    setLoopOn((on) => {
      const next = !on;
      loopRef.current = next
        ? stepRangeRef.current || { startTime: 0, endTime: timelineDuration }
        : null;
      return next;
    });
  };

  const beginStep = async (step) => {
    if (scaleOn) {
      setScaleOn(false);
      stopAllNotes();
    }
    const range = rangeForStep(songNotes, step);
    if (!range) return;
    const nextBpm = step.tempo || bpm;
    stepRangeRef.current = range;
    loopRef.current = range;
    setLoopOn(true);
    setActiveStepId(step.id);
    setBpm(nextBpm);
    setPausedTime(range.startTime);
    setPlayhead(range.startTime);
    elapsedRef.current = range.startTime;
    playedNotesRef.current = new Set(
      songNotes
        .filter((note) => note.startTime < range.startTime)
        .map((note) => note.id),
    );
    setActiveNote(null);
    try {
      await resumeAudio();
    } catch {
      // The lesson clock still starts if the synth cannot.
    }
    startTimeRef.current =
      performance.now() - (range.startTime * BASE_TEMPO_BPM) / nextBpm;
    setIsPlaying(true);
  };

  const toggleHank = async (tempo) => {
    const hank = songData?.tutorial?.hankNotes;
    if (!hank) return;
    const forced = typeof tempo === 'number';
    const nextTempo = forced ? tempo : (hank.tempo || songData.defaultTempo || bpm);
    if (activeStepId === 'hank' && (!forced || bpm === nextTempo)) {
      stopAllNotes();
      setIsPlaying(false);
      setLoopOn(false);
      loopRef.current = null;
      stepRangeRef.current = null;
      setActiveStepId(null);
      return;
    }
    await beginStep({
      id: 'hank',
      startNote: hank.startNote,
      endNote: hank.endNote,
      tempo: nextTempo,
    });
  };

  const toggleScale = async () => {
    if (scaleOn) {
      const saved = resumeAfterScaleRef.current;
      stopAllNotes();
      setScaleOn(false);
      setIsPlaying(false);
      loopRef.current = saved?.loop ?? null;
      stepRangeRef.current = saved?.stepRange ?? null;
      setLoopOn(Boolean(saved?.loop));
      setActiveStepId(saved?.stepId ?? null);
      const time = saved?.time ?? 0;
      elapsedRef.current = time;
      playedNotesRef.current = new Set(
        songNotes.filter((note) => note.startTime <= time).map((note) => note.id),
      );
      setPausedTime(time);
      setPlayhead(time);
      setActiveNote(null);
      return;
    }
    if (!scaleNotes.length) return;
    resumeAfterScaleRef.current = {
      time: currentElapsed(),
      loop: loopRef.current,
      stepRange: stepRangeRef.current,
      stepId: activeStepId,
    };
    const end = scaleNotes[scaleNotes.length - 1].startTime + scaleNotes[scaleNotes.length - 1].duration;
    loopRef.current = { startTime: 0, endTime: end };
    stepRangeRef.current = null;
    playedNotesRef.current = new Set();
    elapsedRef.current = 0;
    startTimeRef.current = performance.now();
    setLoopOn(true);
    setActiveStepId(null);
    setPausedTime(0);
    setPlayhead(0);
    setActiveNote(null);
    setCurrentLyric(scaleNotes[0].lyric || '');
    setScaleOn(true);
    setIsPlaying(true);
    try {
      await resumeAudio();
    } catch {
      // The scale clock still runs if the synth cannot.
    }
  };

  const handleTogglePlay = async () => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    if (!isPlaying) {
      const resumeAt = pausedTime >= timelineDuration ? 0 : pausedTime;
      await resumeAudio();
      if (resumeAt === 0) {
        playedNotesRef.current.clear();
        setActiveNote(null);
        setCurrentLyric('Ready to play...');
        setPlayhead(0);
        setPausedTime(0);
      }
      startTimeRef.current = performance.now() - (resumeAt * BASE_TEMPO_BPM) / bpm;
      setIsPlaying(true);
    } else {
      setPausedTime(((performance.now() - startTimeRef.current) * bpm) / BASE_TEMPO_BPM);
      stopAllNotes();
      setIsPlaying(false);
    }
  };

  const togglePlayRef = useRef(handleTogglePlay);
  const sheetOpenRef = useRef(sheetOpen);
  togglePlayRef.current = handleTogglePlay;
  sheetOpenRef.current = sheetOpen;

  const openSheet = useCallback((event) => {
    event.stopPropagation();
    setSheetOpen(true);
  }, []);

  const closeSheet = useCallback(() => setSheetOpen(false), []);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && sheetOpenRef.current) {
        event.preventDefault();
        setSheetOpen(false);
        return;
      }
      if (!spacebarTogglesPlayback(event)) return;
      event.preventDefault();
      blurPlaybackControl(event.target);
      togglePlayRef.current();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    const notesList = notesForTimeline;

    const render = (now) => {
      const smokeTarget = hankTalkingRef.current ? 1 : 0;
      if (smokeTarget !== smokeMixTargetRef.current) {
        smokeMixFromRef.current = smokeMixRef.current;
        smokeMixTargetRef.current = smokeTarget;
        smokeMixAtRef.current = now;
      }
      const smokeT = Math.min(1, (now - smokeMixAtRef.current) / SMOKE_CROSSFADE_MS);
      smokeMixRef.current = smokeMixFromRef.current
        + (smokeMixTargetRef.current - smokeMixFromRef.current) * smokeT;

      let elapsed = isPlaying
        ? ((now - startTimeRef.current) * bpm) / BASE_TEMPO_BPM
        : pausedTime;
      if (isScrubbingRef.current && !isPlaying) {
        elapsed = elapsedRef.current;
      } else {
        elapsedRef.current = elapsed;
      }
      const loop = loopRef.current;
      if (isPlaying && loop && elapsed >= loop.endTime) {
        elapsed = loop.startTime;
        startTimeRef.current =
          now - (elapsed * BASE_TEMPO_BPM) / bpm;
        playedNotesRef.current = new Set(
          notesList
            .filter((note) => note.startTime < loop.startTime)
            .map((note) => note.id),
        );
        setActiveNote(null);
      }
      if (isPlaying && !loop && elapsed >= timelineDuration + 250) {
        setPausedTime(timelineDuration);
        setPlayhead(timelineDuration);
        setIsPlaying(false);
        return;
      }
      if (!isScrubbingRef.current && now - lastPlayheadUpdateRef.current > 120) {
        lastPlayheadUpdateRef.current = now;
        setPlayhead(elapsed);
      }

      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

      // Background
      ctx.fillStyle = '#111115';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Viotin Strings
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
      const speed = NOTE_PX_PER_MS;

      notesList.forEach((note) => {
        // Written rests are not drawn and are removed from this timeline.
        if (isRestNote(note)) return;
        const noteX = HIT_LINE_X + (note.startTime - elapsed) * speed;
        const noteY = stringYs[note.string];
        const tailWidth = (note.duration || 1000) * speed; 

        if (noteX > -tailWidth - 50 && noteX < CANVAS_W + 50) {
          drawGhostTail(ctx, noteX, noteY, tailWidth, now);

          const fingerLabel =
            note.finger !== undefined && note.finger !== null ? String(note.finger) : '';
          const wideLabel = fingerLabel.length > 1;
          const radius = note.role === 'grace' ? (wideLabel ? 16 : 12) : wideLabel ? 22 : 20;

          // Yellow note head. The current note uses smoke, gold by default and green while Hank talks.
          const isCurrent = activeNoteIdRef.current != null && note.id === activeNoteIdRef.current;
          const goldSmoke = goldSmokeRef.current;
          const greenSmoke = greenSmokeRef.current;
          const smokeMix = smokeMixRef.current;
          const goldReady = goldSmoke && goldSmoke.complete && goldSmoke.naturalWidth;
          const greenReady = greenSmoke && greenSmoke.complete && greenSmoke.naturalWidth;
          ctx.beginPath();
          ctx.arc(noteX, noteY, radius, 0, Math.PI * 2);
          if (isCurrent && (goldReady || greenReady)) {
            ctx.save();
            ctx.clip();
            ctx.filter = 'brightness(1.3) saturate(1.2)';
            if (goldReady && smokeMix < 1) {
              ctx.globalAlpha = 1 - smokeMix;
              ctx.drawImage(goldSmoke, noteX - radius, noteY - radius, radius * 2, radius * 2);
            }
            if (greenReady && smokeMix > 0) {
              ctx.globalAlpha = smokeMix;
              ctx.drawImage(greenSmoke, noteX - radius, noteY - radius, radius * 2, radius * 2);
            }
            ctx.restore();
            ctx.beginPath();
            ctx.arc(noteX, noteY, radius, 0, Math.PI * 2);
            ctx.lineWidth = 3;
            ctx.strokeStyle = smokeMix > 0.5 ? '#86efac' : '#fde68a';
            ctx.shadowColor = smokeMix > 0.5 ? 'rgba(34, 197, 94, 0.95)' : 'rgba(234, 179, 8, 0.95)';
            ctx.shadowBlur = 16;
            ctx.stroke();
            ctx.shadowBlur = 0;
          } else {
            ctx.fillStyle = '#eab308';
            ctx.fill();
            ctx.lineWidth = 2;
            ctx.strokeStyle = '#ffffff';
            ctx.stroke();
          }

          // Finger number stays readable on top of the smoke.
          ctx.font = wideLabel ? 'bold 12px sans-serif' : 'bold 16px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          if (isCurrent) {
            ctx.lineWidth = 3;
            if (smokeMix > 0.5) {
              ctx.strokeStyle = '#052e16';
              ctx.strokeText(fingerLabel, noteX, noteY);
              ctx.fillStyle = '#f8fafc';
            } else {
              ctx.strokeStyle = '#fff8df';
              ctx.strokeText(fingerLabel, noteX, noteY);
              ctx.fillStyle = '#1c1917';
            }
          } else {
            ctx.fillStyle = '#000000';
          }
          ctx.fillText(fingerLabel, noteX, noteY);

          if (note.positionMark) {
            ctx.fillStyle = note.shift ? '#fde68a' : '#e7e5e4';
            ctx.font = 'bold 12px sans-serif';
            ctx.fillText(
              `${note.shift ? 'shift ' : ''}Pos ${note.positionMark}`,
              noteX,
              noteY - radius - 12,
            );
          }

          // Print lyric syllables under each moving note; alternate printed
          // verse lines use a second baseline.
          if (note.lyric || note.lyric2) {
            ctx.save();
            ctx.fillStyle = '#eab308';
            ctx.font = 'bold 20px sans-serif';
            ctx.textAlign = 'center';
            ctx.shadowColor = 'rgba(0,0,0,0.8)';
            ctx.shadowBlur = 6;
            ctx.shadowOffsetX = 2;
            ctx.shadowOffsetY = 2;
            if (note.lyric) ctx.fillText(note.lyric, noteX, noteY + 44);
            if (note.lyric2) ctx.fillText(note.lyric2, noteX, noteY + 68);
            ctx.restore();
          }
        }

        // Trigger when crossing the hit line
        if (isPlaying && !isScrubbingRef.current && noteX <= HIT_LINE_X && !playedNotesRef.current.has(note.id)) {
          playedNotesRef.current.add(note.id);
          playViolinNote(
            note.pitch,
            ((note.duration || 800) / 1000) * (BASE_TEMPO_BPM / bpm),
          );
          setActiveNote(note);
          const activeLyrics = [note.lyric, note.lyric2].filter(Boolean);
          if (activeLyrics.length) setCurrentLyric(activeLyrics.join(' / '));
        }
      });

      animFrameRef.current = requestAnimationFrame(render);
    };

    animFrameRef.current = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, [isPlaying, bpm, notesForTimeline, pausedTime, timelineDuration]);

  const styles = {
    container: { display: 'flex', flexDirection: 'column', gap: '20px', padding: '20px', backgroundColor: '#1e1e24', minHeight: '100vh', color: 'white', fontFamily: 'sans-serif' },
    header: { display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '12px', backgroundColor: '#e7c996', backgroundImage: 'repeating-linear-gradient(4deg, rgba(132, 82, 35, 0.10) 0px, rgba(132, 82, 35, 0.10) 1px, transparent 2px, transparent 9px), linear-gradient(110deg, #f1dfbd, #d9b77f 48%, #eed8ae)', padding: '15px 20px', borderRadius: '8px', boxShadow: '0 10px 30px -10px rgba(0,0,0,0.5)', border: '1px solid #b58b55' },
    titleGroup: { display: 'flex', alignItems: 'center', gap: '18px', minWidth: '370px' },
    timeline: { display: 'flex', alignItems: 'center', gap: '8px', color: '#513719', fontSize: '12px', fontVariantNumeric: 'tabular-nums' },
    controlsGroup: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '16px' },
    buttonPrimary: { padding: '12px 30px', backgroundColor: '#198754', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 'bold', fontSize: '20px', accentColor: '#059669' },
    buttonSecondary: { padding: '12px 22px', backgroundColor: '#198754', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 'bold', fontSize: '20px', accentColor: '#059669' },
    mainSplit: { display: 'flex', gap: '20px', alignItems: 'stretch' },
    canvasWrapper: { flex: 2, position: 'relative', backgroundColor: '#1a1a1a', borderRadius: '8px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', boxShadow: '0 10px 30px -10px rgba(0,0,0,0.5)' },
    noteSymbolPopup: { position: 'absolute', left: `${(HIT_LINE_X / 2 / CANVAS_W) * 100}%`, minWidth: '48px', padding: '8px 12px', borderRadius: '20px', backgroundColor: '#fff8df', border: '2px solid #eab308', color: '#292524', boxShadow: '0 4px 12px rgba(0,0,0,0.45)', textAlign: 'center', fontSize: '24px', fontWeight: '900', lineHeight: 1, pointerEvents: 'none', zIndex: 5, animation: 'notePopupPulse 1.2s ease-in-out infinite' },
    popupControls: { position: 'absolute', top: '20px', left: '20px', display: 'flex', alignItems: 'center', gap: '10px', zIndex: 20 },
    popupLabels: { display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '8px' },
    popupRow: { display: 'flex', alignItems: 'center', gap: '8px' },
    popupToggle: { display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 10px', border: '1px solid rgba(255,255,255,0.6)', borderRadius: '18px', color: 'white', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 'bold', boxShadow: '0 3px 8px rgba(0,0,0,0.4)' },
    popupToggleTrack: { width: '34px', height: '18px', padding: '2px', display: 'flex', alignItems: 'center', borderRadius: '10px', backgroundColor: '#d4d4d8' },
    popupToggleKnob: { width: '14px', height: '14px', borderRadius: '50%', backgroundColor: 'white', boxShadow: '0 1px 3px rgba(0,0,0,0.4)' },
    activePopup: { backgroundColor: '#dc2626', color: 'white', padding: '8px 16px', borderRadius: '20px', fontWeight: 'bold', fontSize: '18px', boxShadow: '0 4px 12px rgba(0,0,0,0.5), 0 0 20px 4px rgba(220,38,38,0.3)', whiteSpace: 'nowrap' },
    nextPopup: { backgroundColor: '#16a34a', color: 'white', padding: '8px 16px', borderRadius: '20px', fontWeight: 'bold', fontSize: '18px', boxShadow: '0 4px 12px rgba(0,0,0,0.5), 0 0 20px 4px rgba(22,163,74,0.3)', whiteSpace: 'nowrap' },
    simulatorWrapper: { 
      flex: 1.2, 
      minWidth: '500px', 
      backgroundColor: '#0c6b12',
      padding: '24px 30px 36px', 
      borderRadius: '8px', 
      border: '1px solid rgba(255,255,255,0.1)', 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      justifyContent: 'flex-start', 
      position: 'relative',
      overflow: 'visible',
      boxShadow: '0 10px 30px -10px rgba(0,0,0,0.5)'
    },
    bottomSection: { backgroundColor: '#2a2a35', padding: '20px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 10px 30px -10px rgba(0,0,0,0.5)' },
    lyricsBox: { marginTop: '15px', textAlign: 'center', padding: '15px', backgroundColor: '#18181b', borderRadius: '6px', boxShadow: '0 8px 20px -8px rgba(0,0,0,0.4)' }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div style={styles.titleGroup}>
          <div style={{ fontWeight: 'bold', fontSize: '20px', color: '#513719', letterSpacing: '1px', whiteSpace: 'nowrap' }}>
          Wiz Hank Studio
          </div>
          <label style={styles.timeline}>
            <span>{(playhead / 1000).toFixed(1)}s</span>
            <input aria-label="Seek through song" type="range" min="0" max={timelineDuration} step="50" value={Math.min(playhead, timelineDuration)} onPointerDown={() => { isScrubbingRef.current = true; }} onChange={handleSeek} style={{ width: '150px', accentColor: '#8b5e2b', cursor: 'pointer', touchAction: 'none' }} />
            <span>{(timelineDuration / 1000).toFixed(1)}s</span>
          </label>
        </div>
        
        <div style={styles.controlsGroup}>
          <button style={styles.buttonSecondary} onClick={onBack}>
            🎵 Change Song
          </button>

          <button style={styles.buttonPrimary} title="Spacebar plays and pauses" onClick={handleTogglePlay}>
            {isPlaying ? 'Pause' : 'Start Lesson'}
          </button>
          
          <label style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            Tempo: <input aria-label="Tempo" type="range" min="25" max="220" value={bpm} onChange={handleTempoChange} style={{ accentColor: '#059669', cursor: 'pointer' }} /> {bpm} BPM
          </label>
          <label style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            Vol: <input aria-label="Volume" type="range" min="0" max="100" value={volume} onChange={(e) => setVolume(Number(e.target.value))} style={{ accentColor: '#059669', cursor: 'pointer' }} /> {volume}%
          </label>
          {songData?.key && (
            <button
              type="button"
              aria-pressed={scaleOn}
              title={`Play the ${songData.key} scale up and down, one octave. Click again to stop.`}
              onClick={(event) => {
                event.stopPropagation();
                toggleScale();
              }}
              style={{
                ...styles.buttonSecondary,
                padding: '8px 14px',
                fontSize: '16px',
                backgroundColor: scaleOn ? '#b45309' : '#0f766e',
                whiteSpace: 'nowrap',
              }}
            >
              Scale: {songData.key} {scaleOn ? '■' : '▶'}
            </button>
          )}
        </div>
        
        <button style={styles.buttonSecondary} onClick={() => document.documentElement.requestFullscreen()}>Fullscreen</button>
      </div>

      <AskWizHank
        song={songData}
        section={sectionAtPlayhead(scaleOn ? songData : { ...songData, notes: songNotes }, playhead)}
        onTalkingChange={setTutorTalking}
      />
      <div
        style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}
      >
        <button
          type="button"
          data-testid="hank-talking-toggle"
          aria-pressed={hankTalking}
          onClick={(event) => {
            event.stopPropagation();
            setPreviewTalking((on) => !on);
          }}
          style={{
            padding: '6px 12px',
            borderRadius: '999px',
            border: '1px solid #a8a29e',
            backgroundColor: hankTalking ? '#854d0e' : '#292524',
            color: '#fafaf9',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          Hank talking: {hankTalking ? 'on' : 'off'}
        </button>
        <span style={{ color: '#d6d3d1', fontSize: '13px' }}>
          Preview swap: add ?hankTalking=1
        </span>
      </div>

      {hasHigherPositions && (
        <div
          role="group"
          aria-label="Positions"
          style={{ display: 'flex', gap: '8px', alignItems: 'center' }}
        >
          <span style={{ color: '#e7e5e4', fontWeight: 700 }}>Positions:</span>
          {[
            ['first', '1st'],
            ['higher', 'Higher'],
          ].map(([mode, label]) => (
            <button
              key={mode}
              type="button"
              aria-pressed={positionMode === mode}
              onClick={(event) => {
                event.stopPropagation();
                setPositionMode(mode);
              }}
              style={{
                ...styles.buttonSecondary,
                padding: '8px 14px',
                fontSize: '16px',
                backgroundColor: positionMode === mode ? '#b45309' : '#198754',
              }}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {songData?.lesson?.steps?.length > 0 && (
        <div
          aria-label="Lesson practice"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '10px',
            alignItems: 'center',
            backgroundColor: '#2a2a35',
            padding: '12px 14px',
            borderRadius: '8px',
            border: '1px solid rgba(255,255,255,0.1)',
          }}
        >
          {songData.lesson.steps.map((step) => (
            <button
              key={step.id}
              type="button"
              aria-pressed={activeStepId === step.id}
              title={step.hint || undefined}
              onClick={() => beginStep(step)}
              style={{
                ...styles.buttonSecondary,
                padding: '8px 14px',
                fontSize: '16px',
                backgroundColor: activeStepId === step.id ? '#b45309' : '#198754',
              }}
            >
              {step.title}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setTempo(songData.lesson.slowTempo)}
            style={{ ...styles.buttonSecondary, padding: '8px 14px', fontSize: '16px' }}
          >
            Slow practice {songData.lesson.slowTempo} BPM
          </button>
          <button
            type="button"
            onClick={() =>
              setTempo(songData.lesson.balladTempo || songData.defaultTempo || 72)
            }
            style={{ ...styles.buttonSecondary, padding: '8px 14px', fontSize: '16px' }}
          >
            {songData.lesson.fullTempoLabel || 'Ballad tempo'}{' '}
            {songData.lesson.balladTempo || songData.defaultTempo} BPM
          </button>
          <button
            type="button"
            aria-pressed={loopOn}
            onClick={toggleLoop}
            style={{
              ...styles.buttonSecondary,
              padding: '8px 14px',
              fontSize: '16px',
              backgroundColor: loopOn ? '#b45309' : '#198754',
            }}
          >
            Loop {loopOn ? 'on' : 'off'}
          </button>
        </div>
      )}

      <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span style={{ color: '#a1a1aa', fontSize: '12px', letterSpacing: '0.04em' }}>Seek</span>
        <input
          className="song-seek"
          aria-label="Song position"
          type="range"
          min="0"
          max={timelineDuration}
          step="20"
          value={Math.min(playhead, timelineDuration)}
          onPointerDown={() => { isScrubbingRef.current = true; }}
          onChange={handleSeek}
          style={{ flex: 1, cursor: 'pointer', touchAction: 'none' }}
        />
      </label>
      <style>{`
        input.song-seek { -webkit-appearance: none; appearance: none; height: 18px; background: transparent; margin: 0; }
        input.song-seek::-webkit-slider-runnable-track { height: 4px; background: #3f3f46; border-radius: 999px; }
        input.song-seek::-webkit-slider-thumb { -webkit-appearance: none; width: 14px; height: 14px; margin-top: -5px; border-radius: 50%; background: #eab308; border: 2px solid #fff8df; }
        input.song-seek::-moz-range-track { height: 4px; background: #3f3f46; border-radius: 999px; }
        input.song-seek::-moz-range-thumb { width: 14px; height: 14px; border-radius: 50%; background: #eab308; border: 2px solid #fff8df; }
      `}</style>

      <div style={styles.mainSplit} onClick={handleTogglePlay}>
        <div
          style={{ ...styles.canvasWrapper, cursor: 'grab', touchAction: 'none' }}
          onPointerDown={onHighwayPointerDown}
          onPointerMove={onHighwayPointerMove}
          onPointerUp={onHighwayPointerUp}
          onPointerCancel={onHighwayPointerUp}
        >
          <style>{`@keyframes notePopupPulse { 0%, 100% { transform: translate(-50%, -50%) scale(1); box-shadow: 0 4px 12px rgba(0,0,0,0.45), 0 0 0 0 rgba(234,179,8,0.35); } 50% { transform: translate(-50%, -50%) scale(1.08); box-shadow: 0 4px 12px rgba(0,0,0,0.45), 0 0 18px 5px rgba(234,179,8,0.3); } }`}</style>
          <canvas ref={canvasRef} width={CANVAS_W} height={CANVAS_H} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          <img
            ref={goldSmokeRef}
            alt=""
            src={smokeSrc(SMOKY_GOLD_NOTE, SMOKY_GOLD_NOTE_STILL, reducedMotion)}
            style={{ position: 'absolute', width: 1, height: 1, opacity: 0, pointerEvents: 'none' }}
          />
          <img
            ref={greenSmokeRef}
            alt=""
            src={smokeSrc(SMOKY_GREEN_ORB, SMOKY_GREEN_ORB_STILL, reducedMotion)}
            style={{ position: 'absolute', width: 1, height: 1, opacity: 0, pointerEvents: 'none' }}
          />
          {activeNote?.pitch && (
            <div
              data-testid="live-note-label"
              data-note-smoke={hankTalking ? 'green' : 'gold'}
              aria-label={`Note ${activeNote.pitch.replace(/[0-9]/g, '')}`}
              style={{
                ...styles.noteSymbolPopup,
                top: `${([120, 240, 360, 480][Number(activeNote.string)] / CANVAS_H) * 100}%`,
                color: hankTalking ? '#f8fafc' : '#1c1917',
                WebkitTextStroke: hankTalking ? '1px #052e16' : '1px #fff8df',
                backgroundColor: hankTalking ? '#052e16' : '#3f2a08',
                overflow: 'hidden',
                border: hankTalking ? '2px solid #86efac' : '2px solid #fde68a',
                boxShadow: hankTalking
                  ? '0 0 18px 6px rgba(34, 197, 94, 0.75)'
                  : '0 0 18px 6px rgba(234, 179, 8, 0.75)',
                transition: `border-color ${SMOKE_CROSSFADE_MS}ms ease, box-shadow ${SMOKE_CROSSFADE_MS}ms ease, color ${SMOKE_CROSSFADE_MS}ms ease`,
                animation: reducedMotion ? 'none' : styles.noteSymbolPopup.animation,
              }}
            >
              <SmokeFill talking={hankTalking} reduced={reducedMotion} />
              <span style={{ position: 'relative', zIndex: 1 }}>
                {activeNote.pitch.replace(/[0-9]/g, '')}
              </span>
            </div>
          )}
        </div>
        
        <div data-testid="fretboard-panel" style={styles.simulatorWrapper}>
          <div style={styles.popupControls}>
            <div style={styles.popupLabels} aria-live="polite">
              {activeNote && (
                <div style={styles.popupRow}>
                  <div style={styles.activePopup}>
                    LIVE · Finger: {activeNote.finger} | Pitch: {activeNote.pitch}
                    {activeNote.positionMark ? ` | Pos ${activeNote.positionMark}` : ''}
                    {activeNote.shift ? ' · shift' : ''}
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={showLiveFingerboardNote}
                    aria-label="Show live note on simulator"
                    style={{
                      ...styles.popupToggle,
                      backgroundColor: showLiveFingerboardNote ? '#15803d' : '#52525b',
                    }}
                    onClick={(event) => {
                      event.stopPropagation();
                      setShowLiveFingerboardNote((visible) => !visible);
                    }}
                  >
                    {showLiveFingerboardNote ? 'ON' : 'OFF'}
                    <span
                      style={{
                        ...styles.popupToggleTrack,
                        backgroundColor: showLiveFingerboardNote ? '#86efac' : '#d4d4d8',
                        justifyContent: showLiveFingerboardNote ? 'flex-end' : 'flex-start',
                      }}
                      aria-hidden="true"
                    >
                      <span style={styles.popupToggleKnob} />
                    </span>
                  </button>
                </div>
              )}
              {nextNote && (
                <div style={styles.popupRow}>
                  <div style={styles.nextPopup}>
                    NEXT · Finger: {nextNote.finger} | Pitch: {nextNote.pitch}
                    {nextNote.positionMark ? ` | Pos ${nextNote.positionMark}` : ''}
                    {nextNote.shift ? ' · shift' : ''}
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={showNextFingerboardNote}
                    aria-label="Show pre-note on simulator"
                    style={{
                      ...styles.popupToggle,
                      backgroundColor: showNextFingerboardNote ? '#15803d' : '#52525b',
                    }}
                    onClick={(event) => {
                      event.stopPropagation();
                      setShowNextFingerboardNote((visible) => !visible);
                    }}
                  >
                    {showNextFingerboardNote ? 'ON' : 'OFF'}
                    <span
                      style={{
                        ...styles.popupToggleTrack,
                        backgroundColor: showNextFingerboardNote ? '#86efac' : '#d4d4d8',
                        justifyContent: showNextFingerboardNote ? 'flex-end' : 'flex-start',
                      }}
                      aria-hidden="true"
                    >
                      <span style={styles.popupToggleKnob} />
                    </span>
                  </button>
                </div>
              )}
            </div>
          </div>
          <div style={{ width: '100%', marginTop: '132px', display: 'flex', justifyContent: 'center', overflow: 'visible' }}>
            <ViolinFingerboard
              activeNote={activeNote}
              nextNote={nextNote}
              showActiveNote={showLiveFingerboardNote}
              showNextNote={showNextFingerboardNote}
              instrument={songData?.instrument || 'viotin'}
              hankTalking={hankTalking}
            />
          </div>
          <SheetThumbnail song={songData} onClick={openSheet} />
        </div>
      </div>

      <div style={styles.bottomSection}>
        <div style={{ backgroundColor: '#fdf6e3', borderRadius: '4px', padding: '10px', boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.1)' }}>
          <MusicScoreDisplay 
            songData={displaySong} 
            isPlaying={isPlaying}
            bpm={bpm}
            pausedTime={pausedTime}
            startTime={startTimeRef.current}
            activeNote={activeNote}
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

      {sheetOpen && <SheetMusicModal song={songData} onClose={closeSheet} />}

      <SongTutorialGuide
        tutorial={songData?.tutorial}
        hankActive={activeStepId === 'hank'}
        onToggleHank={(event) => {
          event.stopPropagation();
          toggleHank();
        }}
        onHankSlow={(event) => {
          event.stopPropagation();
          toggleHank(songData?.tutorial?.hankNotes?.practiceTempo);
        }}
      />
    </div>
  );
}
