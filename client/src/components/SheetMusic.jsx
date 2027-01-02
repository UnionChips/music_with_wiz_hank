import React, { memo, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { buildSheet } from '../songs/sheetMusic';

const SPACE = 12;

function accidentalText(symbol) {
  if (symbol === '#') return '♯';
  if (symbol === 'b') return '♭';
  if (symbol === 'n') return '♮';
  return '';
}

function signatureSteps(clef, fifths) {
  const count = Math.min(7, Math.abs(fifths));
  const table = fifths >= 0
    ? { treble: [4, 1, 5, 2, -1, 3, 0], bass: [2, -1, 3, 0, -3, 1, -2] }
    : { treble: [0, 3, -1, 2, -2, 1, -3], bass: [-2, 1, -3, 0, -4, -1, -5] };
  return table[clef].slice(0, count);
}

function RestGlyph({ note, middleY }) {
  const x = note.x;
  if (note.wholeMeasure || note.type === 'whole') {
    return <rect x={x - 6} y={middleY - SPACE - 5} width={12} height={5} fill="#1a1a1a" />;
  }
  if (note.type === 'half') {
    return <rect x={x - 6} y={middleY} width={12} height={5} fill="#1a1a1a" />;
  }
  if (note.type === 'eighth' || note.type === '16th' || note.type === '32nd' || note.type === '64th') {
    const extra = note.type === '16th' ? 1 : note.type === '32nd' ? 2 : note.type === '64th' ? 3 : 0;
    return (
      <g fill="#1a1a1a">
        <path d={`M ${x + 2} ${middleY - 14} c -6 4 -8 9 -2 12 c 4 2 6 2 6 6 c 0 3 -4 5 -4 5`} fill="none" stroke="#1a1a1a" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx={x - 3} cy={middleY + 8} r="2.1" />
        {extra > 0 && <circle cx={x - 3} cy={middleY + 13} r="1.7" />}
        {extra > 1 && <circle cx={x + 1} cy={middleY + 16} r="1.5" />}
      </g>
    );
  }
  return (
    <path
      d={`M ${x - 1} ${middleY - 15} c 4 3 5 5 2 8 c -3 3 -1 4 2 7 c 2 2 2 4 -1 5 c -2 1 -2 3 1 4 c 2 1 2 3 -1 4`}
      fill="none"
      stroke="#1a1a1a"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  );
}

function NoteHead({ note }) {
  const open = note.type === 'whole' || note.type === 'half';
  const rx = note.grace ? 4.4 : note.type === 'whole' ? 7.2 : 6.4;
  const ry = note.grace ? 3.2 : 4.5;
  return (
    <ellipse
      cx={note.x}
      cy={note.y}
      rx={rx}
      ry={ry}
      transform={`rotate(-22 ${note.x} ${note.y})`}
      fill={open ? 'none' : '#1a1a1a'}
      stroke="#1a1a1a"
      strokeWidth={open ? 1.5 : 1}
    />
  );
}

function Flags({ note }) {
  if (note.beam || note.rest || note.type === 'whole' || note.type === 'half' || note.type === 'quarter') return null;
  const count = note.type === '16th' ? 2 : note.type === '32nd' ? 3 : note.type === '64th' ? 4 : 1;
  const up = note.stem !== 'down';
  const x = up ? note.x + 6 : note.x - 6;
  const y = up ? note.y - 34 : note.y + 34;
  const direction = up ? 1 : -1;
  return (
    <g fill="#1a1a1a">
      {Array.from({ length: count }, (_, index) => {
        const tip = y + direction * index * 6;
        return (
          <path
            key={index}
            d={up
              ? `M ${x} ${tip} c 8 2 10 8 4 12 c -4 -4 -6 -6 -4 -12`
              : `M ${x} ${tip} c 8 -2 10 -8 4 -12 c -4 4 -6 6 -4 12`}
          />
        );
      })}
    </g>
  );
}

function ledgersFor(note, staffTop) {
  if (note.rest) return [];
  const top = staffTop;
  const bottom = staffTop + STAFF_HEIGHT_PX;
  const lines = [];
  for (let y = top - SPACE; y >= note.y - 1; y -= SPACE) lines.push(y);
  for (let y = bottom + SPACE; y <= note.y + 1; y += SPACE) lines.push(y);
  return lines;
}

const STAFF_HEIGHT_PX = SPACE * 4;

function openTie(system) {
  if (!system) return null;
  const notes = system.measures.flatMap((measure) => measure.notes);
  for (let index = notes.length - 1; index >= 0; index -= 1) {
    const note = notes[index];
    if (!note.tieToNext || note.rest || note.grace) continue;
    const continued = notes
      .slice(index + 1)
      .some((item) => !item.grace && item.pitch === note.pitch);
    if (!continued) return note;
  }
  return null;
}

function StaffSystem({ system, previousSystem = null, crossSystemTies = false }) {
  const { staffTop, middleY, lyricY } = system;
  const right = system.width;
  const incoming = crossSystemTies ? openTie(previousSystem) : null;
  return (
    <g transform={`translate(0 ${system.y})`}>
      {[0, 1, 2, 3, 4].map((line) => (
        <line
          key={line}
          x1={8}
          x2={right}
          y1={staffTop + line * SPACE}
          y2={staffTop + line * SPACE}
          stroke="#1c1c1c"
          strokeWidth="1"
        />
      ))}
      <text
        x={14}
        y={staffTop + 34}
        fontSize={system.clef === 'bass' ? 48 : 62}
        fontFamily="Georgia, 'Times New Roman', serif"
      >
        {system.clef === 'bass' ? '𝄢' : '𝄞'}
      </text>
      {signatureSteps(system.clef, system.fifths).map((step, index) => (
        <text
          key={`${step}-${index}`}
          x={46 + index * 12}
          y={middleY - step * (SPACE / 2)}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize="18"
          fontFamily="Georgia, 'Times New Roman', serif"
        >
          {system.fifths >= 0 ? '♯' : '♭'}
        </text>
      ))}
      {system.showTime && (
        <g>
          <text
            x={46 + Math.abs(system.fifths) * 12 + 14}
            y={staffTop + 16}
            textAnchor="middle"
            fontSize="17"
            fontWeight="700"
            fontFamily="Georgia, 'Times New Roman', serif"
          >
            {system.meter.beats}
          </text>
          <text
            x={46 + Math.abs(system.fifths) * 12 + 14}
            y={staffTop + 34}
            textAnchor="middle"
            fontSize="17"
            fontWeight="700"
            fontFamily="Georgia, 'Times New Roman', serif"
          >
            {system.meter.beatType}
          </text>
        </g>
      )}
      {system.measures.map((measure, index) => (
        <g key={`${measure.time}-${index}`}>
          {measure.number != null && (
            <text x={measure.x} y={14} fontSize="11" fill="#5c5144" fontFamily="Georgia, serif">
              {measure.number}
            </text>
          )}
          <line
            x1={measure.x + measure.width}
            x2={measure.x + measure.width}
            y1={staffTop}
            y2={staffTop + STAFF_HEIGHT_PX}
            stroke="#1c1c1c"
            strokeWidth={measure.final ? 3.2 : 1}
          />
          {measure.final && (
            <line
              x1={measure.x + measure.width - 5}
              x2={measure.x + measure.width - 5}
              y1={staffTop}
              y2={staffTop + STAFF_HEIGHT_PX}
              stroke="#1c1c1c"
              strokeWidth="1"
            />
          )}
          {measure.notes.map((note, noteIndex) => (
            <g key={`${note.pitch}-${note.x}-${noteIndex}`} data-pitch={note.pitch} data-lyric={note.lyric || ''}>
              {ledgersFor(note, staffTop).map((y) => (
                <line key={y} x1={note.x - 11} x2={note.x + 11} y1={y} y2={y} stroke="#1c1c1c" strokeWidth="1" />
              ))}
              {note.accidental && (
                <text
                  x={note.x - (note.grace ? 12 : 15)}
                  y={note.y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize={note.grace ? 13 : 16}
                  fontFamily="Georgia, serif"
                >
                  {accidentalText(note.accidental)}
                </text>
              )}
              {note.rest ? <RestGlyph note={note} middleY={middleY} /> : <NoteHead note={note} />}
              {!note.rest && note.stem && (
                <line
                  x1={note.stem === 'up' ? note.x + 6 : note.x - 6}
                  x2={note.stem === 'up' ? note.x + 6 : note.x - 6}
                  y1={note.y}
                  y2={note.beam ? note.beam.beamY : note.y + (note.stem === 'up' ? -34 : 34)}
                  stroke="#1a1a1a"
                  strokeWidth="1.3"
                />
              )}
              <Flags note={note} />
              {note.grace && (
                <line x1={note.x - 7} y1={note.y + 8} x2={note.x + 7} y2={note.y - 8} stroke="#1a1a1a" strokeWidth="1.2" />
              )}
              {note.dots > 0 && (
                <circle cx={note.x + 12} cy={note.rest ? middleY - 4 : note.y - 4} r="1.8" fill="#1a1a1a" />
              )}
              {note.lyric && (
                <text x={note.x} y={lyricY} textAnchor="middle" fontSize="12" fontFamily="Georgia, serif" fill="#1a1a1a">
                  {note.lyric}
                </text>
              )}
              {note.lyric2 && (
                <text x={note.x} y={lyricY + 14} textAnchor="middle" fontSize="11" fontFamily="Georgia, serif" fill="#3f3a34">
                  {note.lyric2}
                </text>
              )}
            </g>
          ))}
        </g>
      ))}
      {system.beams.map((beam) => (
        <Beam key={beam.id} beam={beam} />
      ))}
      {system.measures.flatMap((measure) => measure.notes).map((note, index, all) => {
        if (!note.tieToNext) return null;
        const next = all.slice(index + 1).find((item) => !item.grace && item.pitch === note.pitch);
        const y = note.y + (note.y > middleY ? 8 : -8);
        if (!next) {
          if (!crossSystemTies) return null;
          const endX = Math.max(note.x + 18, right - 8);
          return (
            <path
              key={`tie-out-${note.x}`}
              d={`M ${note.x + 8} ${y} Q ${(note.x + endX) / 2} ${y + (note.y > middleY ? 10 : -10)} ${endX} ${y}`}
              fill="none"
              stroke="#1a1a1a"
              strokeWidth="1.2"
            />
          );
        }
        const nextY = next.y + (next.y > middleY ? 8 : -8);
        return (
          <path
            key={`tie-${note.x}`}
            d={`M ${note.x + 8} ${y} Q ${(note.x + next.x) / 2} ${y + (note.y > middleY ? 8 : -8)} ${next.x - 8} ${nextY}`}
            fill="none"
            stroke="#1a1a1a"
            strokeWidth="1.2"
          />
        );
      })}
      {incoming &&
        (() => {
          const notes = system.measures.flatMap((measure) => measure.notes);
          const next = notes.find((item) => !item.grace && !item.rest && item.pitch === incoming.pitch);
          if (!next) return null;
          const y = next.y + (next.y > middleY ? 8 : -8);
          const startX = Math.max(10, next.x - 22);
          return (
            <path
              key={`tie-in-${next.x}`}
              d={`M ${startX} ${y} Q ${(startX + next.x) / 2} ${y + (next.y > middleY ? 10 : -10)} ${next.x - 8} ${y}`}
              fill="none"
              stroke="#1a1a1a"
              strokeWidth="1.2"
            />
          );
        })()}
    </g>
  );
}

function Beam({ beam }) {
  if (!beam.notes.length) return null;
  const levels = Math.max(...beam.notes.map((note) => note.flags || 1));
  const first = beam.notes[0];
  const last = beam.notes[beam.notes.length - 1];
  const x1 = beam.stemUp ? first.x + 6 : first.x - 6;
  const x2 = beam.stemUp ? last.x + 6 : last.x - 6;
  return (
    <g stroke="#1a1a1a" strokeLinecap="butt">
      {Array.from({ length: levels }, (_, level) => {
        const shift = beam.stemUp ? level * 5 : -level * 5;
        const owners = beam.notes.filter((note) => (note.flags || 1) > level);
        if (!owners.length) return null;
        const from = owners[0];
        const to = owners[owners.length - 1];
        const start = beam.stemUp ? from.x + 6 : from.x - 6;
        const end = owners.length === 1
          ? start + (beam.notes[0] === from && from !== last ? 10 : -10)
          : (beam.stemUp ? to.x + 6 : to.x - 6);
        return (
          <line
            key={level}
            x1={level === 0 ? x1 : start}
            x2={level === 0 ? x2 : end}
            y1={beam.beamY + shift}
            y2={beam.beamY + shift}
            strokeWidth="2.6"
          />
        );
      })}
    </g>
  );
}

export function SheetSvg({ model, preview = false }) {
  const system = preview ? model.systems[0] : null;
  const viewHeight = preview && system ? system.height + 8 : model.height;
  const viewWidth = model.width || 420;
  return (
    <svg
      role="img"
      aria-label={`Sheet music for ${model.title}`}
      viewBox={`0 0 ${viewWidth} ${viewHeight || 120}`}
      width={preview ? '100%' : viewWidth}
      height={preview ? '100%' : viewHeight || 120}
      style={{ display: 'block', maxWidth: 'none' }}
    >
      {model.empty || !model.systems.length ? (
        <text x="24" y="72" fontFamily="Georgia, serif" fontSize="16" fill="#3f2a14">
          No notes in this lesson yet.
        </text>
      ) : (
        (preview ? [system] : model.systems).map((item, index) => (
          <StaffSystem
            key={item.y}
            system={preview ? { ...item, y: 0 } : item}
            previousSystem={preview ? null : model.systems[index - 1] || null}
            crossSystemTies={model.crossSystemTies}
          />
        ))
      )}
    </svg>
  );
}

export const SheetThumbnail = memo(function SheetThumbnail({ song, onClick }) {
  const model = useMemo(() => buildSheet(song), [song]);
  return (
    <button
      type="button"
      data-testid="sheet-thumbnail"
      aria-label="Sheet"
      title="View the complete sheet music"
      onPointerDown={(event) => event.stopPropagation()}
      onClick={onClick}
      style={{
        position: 'absolute',
        right: 12,
        bottom: 12,
        zIndex: 30,
        width: 116,
        padding: '4px 4px 2px',
        borderRadius: 8,
        border: '1px solid rgba(255,255,255,0.55)',
        background: '#fbf6ea',
        boxShadow: '0 8px 18px rgba(0,0,0,0.28)',
        cursor: 'pointer',
        color: '#3f2a14',
      }}
    >
      <span style={{ display: 'block', height: 48, overflow: 'hidden', pointerEvents: 'none', background: '#fffdf8', borderRadius: 4 }}>
        <SheetSvg model={model} preview />
      </span>
      <span style={{ display: 'block', marginTop: 1, fontFamily: 'Georgia, serif', fontSize: 12, fontWeight: 700, letterSpacing: '0.12em' }}>
        Sheet
      </span>
    </button>
  );
});

export const SheetMusicModal = memo(function SheetMusicModal({ song, onClose }) {
  const model = useMemo(() => buildSheet(song), [song]);
  const closeRef = useRef(null);
  const scrollerRef = useRef(null);
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return undefined;
    const onWheel = (event) => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      setZoom((current) => Math.min(2.4, Math.max(0.55, current + (event.deltaY < 0 ? 0.1 : -0.1))));
    };
    scroller.addEventListener('wheel', onWheel, { passive: false });
    return () => scroller.removeEventListener('wheel', onWheel);
  }, []);

  const dialog = (
    <div
      data-testid="sheet-backdrop"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 80,
        background: 'rgba(10, 16, 12, 0.66)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 18,
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Complete sheet music for ${model.title}`}
        onClick={(event) => event.stopPropagation()}
        style={{
          width: 'min(1040px, 100%)',
          maxHeight: 'calc(100vh - 36px)',
          display: 'flex',
          flexDirection: 'column',
          background: '#fbf6ea',
          color: '#2a2118',
          borderRadius: 12,
          boxShadow: '0 24px 60px rgba(0,0,0,0.35)',
          overflow: 'hidden',
        }}
      >
        <header style={{ display: 'flex', justifyContent: 'space-between', gap: 16, padding: '16px 18px 10px', borderBottom: '1px solid #e4d3b4' }}>
          <div>
            <div style={{ fontFamily: 'Georgia, serif', fontSize: 26, fontWeight: 700, lineHeight: 1.15 }}>{model.title}</div>
            <div style={{ marginTop: 4, fontSize: 14, color: '#5c4630' }}>
              {[model.composer, model.key, model.timeSignature].filter(Boolean).join(' · ')}
            </div>
            <div style={{ marginTop: 2, fontSize: 12, color: '#7a6550' }}>{model.source}</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
            <button type="button" aria-label="Zoom out" onClick={() => setZoom((current) => Math.max(0.55, Math.round((current - 0.1) * 100) / 100))} style={zoomButton}>−</button>
            <span aria-live="polite" style={{ minWidth: 48, textAlign: 'center', paddingTop: 8, fontVariantNumeric: 'tabular-nums' }}>{Math.round(zoom * 100)}%</span>
            <button type="button" aria-label="Zoom in" onClick={() => setZoom((current) => Math.min(2.4, Math.round((current + 0.1) * 100) / 100))} style={zoomButton}>+</button>
            <button ref={closeRef} type="button" onClick={onClose} style={closeButton}>Close</button>
          </div>
        </header>
        <div ref={scrollerRef} style={{ overflow: 'auto', padding: '12px 16px 28px', background: '#fffdf8' }}>
          <div style={{ width: model.width * zoom, margin: '0 auto' }}>
            <SheetSvg model={model} />
          </div>
        </div>
      </div>
    </div>
  );

  if (typeof document === 'undefined') return dialog;
  return createPortal(dialog, document.body);
});

const zoomButton = {
  width: 36,
  height: 36,
  borderRadius: 8,
  border: '1px solid #c4a574',
  background: '#fff',
  fontSize: 20,
  cursor: 'pointer',
};

const closeButton = {
  marginLeft: 6,
  padding: '8px 16px',
  borderRadius: 8,
  border: 'none',
  background: '#198754',
  color: 'white',
  fontWeight: 800,
  cursor: 'pointer',
};
