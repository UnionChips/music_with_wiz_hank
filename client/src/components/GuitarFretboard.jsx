const STRINGS = [
    { number: 6, name: 'E' },
    { number: 5, name: 'A' },
    { number: 4, name: 'D' },
    { number: 3, name: 'G' },
    { number: 2, name: 'B' },
    { number: 1, name: 'E' },
];

const FRETS = [1, 2, 3, 4];

export default function GuitarFretboard({
    activeNote,
    nextNote,
    showActiveNote = true,
    showNextNote = true,
}) {
    const xFor = (stringNumber) => {
        const index = STRINGS.findIndex((string) => string.number === Number(stringNumber));
        return `${((index + 0.5) / STRINGS.length) * 100}%`;
    };
    const yFor = (fret) => `${((Number(fret) - 0.5) / FRETS.length) * 100}%`;

    const marker = (note, color, label) => {
        if (!note || note.fret == null) return null;
        const open = Number(note.fret) === 0;
        return (
            <div
                data-testid={label}
                style={{
                    position: 'absolute',
                    left: xFor(note.string),
                    top: open ? '-18px' : yFor(note.fret),
                    transform: 'translate(-50%, -50%)',
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    backgroundColor: color,
                    border: '3px solid white',
                    color: 'black',
                    fontWeight: 900,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 3,
                }}
            >
                {note.fret}
            </div>
        );
    };

    return (
        <div
            data-testid="guitar-fretboard"
            style={{
                width: '240px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                fontFamily: 'sans-serif',
            }}
        >
            <div
                style={{
                    width: '150px',
                    height: '54px',
                    backgroundColor: '#8b4513',
                    borderTopLeftRadius: '28px',
                    borderTopRightRadius: '28px',
                    border: '4px solid #5c2e0b',
                    borderBottom: 'none',
                }}
            />
            <div
                style={{
                    position: 'relative',
                    width: '220px',
                    height: '280px',
                    background: 'linear-gradient(#3a2a1a, #1a120c)',
                    border: '3px solid #5c2e0b',
                    borderRadius: '0 0 12px 12px',
                }}
            >
                <div
                    style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        height: '10px',
                        backgroundColor: '#e7e5e4',
                    }}
                />
                {STRINGS.map((string) => (
                    <div
                        key={string.number}
                        style={{
                            position: 'absolute',
                            left: xFor(string.number),
                            top: 0,
                            bottom: 0,
                            width: string.number >= 4 ? '3px' : '2px',
                            backgroundColor: '#e7e5e4',
                            transform: 'translateX(-50%)',
                        }}
                    />
                ))}
                {FRETS.map((fret) => (
                    <div
                        key={fret}
                        data-testid="guitar-fret"
                        style={{
                            position: 'absolute',
                            top: `${(fret / FRETS.length) * 100}%`,
                            left: 0,
                            right: 0,
                            height: '3px',
                            backgroundColor: '#d6d3d1',
                        }}
                    />
                ))}
                {showNextNote && marker(nextNote, '#22c55e', 'next-fret-dot')}
                {showActiveNote && marker(activeNote, '#ef4444', 'live-finger-dot')}
            </div>
            <div
                style={{
                    display: 'flex',
                    justifyContent: 'space-around',
                    width: '220px',
                    marginTop: '6px',
                    color: '#e7e5e4',
                    fontWeight: 800,
                }}
            >
                {STRINGS.map((string) => (
                    <span key={string.number}>{string.name}</span>
                ))}
            </div>
        </div>
    );
}
