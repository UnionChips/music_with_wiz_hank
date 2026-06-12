import Button from 'react-bootstrap/Button';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export function AlphabetTiles({ onSelect }) {
    return (
        <div className="alphabet-tiles">
            <h2 className="section-title">Choose a Letter</h2>
            <p className="section-copy">Tap a large letter to explore its chord.</p>
            <div className="tile-grid">
                {LETTERS.map((letter) => (
                    <Button
                        key={letter}
                        className="letter-tile"
                        variant="light"
                        aria-label={`Letter ${letter}`}
                        onClick={() => onSelect && onSelect(letter)}
                    >
                        {letter}
                    </Button>
                ))}
            </div>
        </div>
    );
}

export default AlphabetTiles;

