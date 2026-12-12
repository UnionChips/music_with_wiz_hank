const cellStyle = {
    backgroundColor: '#fffdf6',
    color: '#292524',
    border: '1px solid #e7d7b0',
    borderRadius: '4px',
    minHeight: '58px',
    padding: '4px 6px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    gap: '2px',
};

const barNumberStyle = {
    fontSize: '11px',
    letterSpacing: '0.04em',
    color: '#8a6a32',
    fontWeight: '700',
};

const chordStyle = {
    fontSize: '15px',
    fontWeight: '700',
    lineHeight: 1.2,
};

function notesByBar(notes) {
    const byBar = new Map();
    for (const note of notes || []) {
        if (note.bar == null) continue;
        if (!byBar.has(note.bar)) byBar.set(note.bar, []);
        byBar.get(note.bar).push(note);
    }
    return byBar;
}

function barLabel(notes) {
    if (!notes || notes.length === 0) return 'TODO';
    if (notes.every((note) => note.role === 'melody-todo'))
        return notes.map((note) => note.lyric).join(' ');
    const chords = [];
    for (const note of notes) {
        if (!note.chord) continue;
        if (chords[chords.length - 1] !== note.chord) chords.push(note.chord);
    }
    if (chords.length > 0) return chords.join('  ');
    return notes
        .map((note) => note.lyric)
        .filter(Boolean)
        .join('  ');
}

export default function ChordChart({ song }) {
    const rows = (song?.sections || []).filter((section) =>
        Array.isArray(section.bars),
    );
    if (rows.length === 0) return null;

    const byBar = notesByBar(song.chartNotes || song.notes);
    const guideRows = rows.filter((section) => section.id !== 'pickup');
    const columnCount = Math.max(
        1,
        ...guideRows.map((section) => section.bars[1] - section.bars[0] + 1),
    );
    const pickup = byBar.get(0)?.[0];

    return (
        <section
            aria-label="Chord chart"
            style={{
                backgroundColor: '#2a2a35',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '8px',
                padding: '16px 18px 18px',
                boxShadow: '0 10px 30px -10px rgba(0,0,0,0.5)',
            }}
        >
            <div
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: '12px',
                    alignItems: 'baseline',
                    marginBottom: '6px',
                }}
            >
                <h2 style={{ margin: 0, fontSize: '22px', color: '#f5e6b8' }}>
                    {song.title}
                </h2>
                <span
                    style={{
                        color: '#eab308',
                        fontWeight: '800',
                        letterSpacing: '0.08em',
                        fontSize: '13px',
                    }}
                >
                    {song.melodySource === 'local'
                        ? 'LOCAL MELODY'
                        : song.chartBlurb
                          ? 'LEAD SHEET'
                          : 'CHORDS'}
                </span>
            </div>
            <p style={{ margin: '0 0 4px', color: '#d6d3d1' }}>
                {song.chartSummary ||
                    `${song.key} · ${song.timeSignature} · medium/up swing · ABAC · 32 bars · concert pitch`}
            </p>
            <p
                style={{
                    margin: '0 0 12px',
                    color: '#eab308',
                    fontWeight: '700',
                }}
            >
                {song.melodySource === 'local' ? (
                    'The staff is your local melody file. These chords stay on the chart.'
                ) : song.chartBlurb ? (
                    song.chartBlurb
                ) : (
                    <>
                        These are guide tones, not the melody. Add your own
                        licensed melody file to practice the head.{' '}
                        <a
                            href="https://www.sheetmusicdirect.com/se/ID_No/59888/Product.aspx"
                            target="_blank"
                            rel="noreferrer"
                            style={{ color: '#f5e6b8' }}
                        >
                            Licensed lead sheet
                        </a>
                        .
                    </>
                )}
            </p>
            {pickup && song.melodySource !== 'local' && !song.chartBlurb && (
                <p style={{ margin: '0 0 12px', color: '#f5f5f4' }}>
                    Pickup · {pickup.pitch?.replace(/[0-9]/g, '')} ·{' '}
                    {pickup.lyric}
                </p>
            )}
            <div style={{ overflowX: 'auto' }}>
                <div
                    style={{
                        display: 'grid',
                        gap: '8px',
                        minWidth: `${52 + columnCount * 112}px`,
                    }}
                >
                    {guideRows.map((section) => {
                        const [start, end] = section.bars;
                        const bars = [];
                        for (let bar = start; bar <= end; bar += 1)
                            bars.push(bar);
                        return (
                            <div
                                key={section.id}
                                style={{
                                    display: 'grid',
                                    gridTemplateColumns: `52px repeat(${columnCount}, minmax(0, 1fr))`,
                                    gap: '6px',
                                    alignItems: 'stretch',
                                }}
                            >
                                <div
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: '#eab308',
                                        fontWeight: '800',
                                        fontSize: '20px',
                                    }}
                                >
                                    {section.label}
                                </div>
                                {bars.map((bar) => (
                                    <div key={bar} style={cellStyle}>
                                        <div style={barNumberStyle}>{bar}</div>
                                        <div style={chordStyle}>
                                            {barLabel(byBar.get(bar))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
