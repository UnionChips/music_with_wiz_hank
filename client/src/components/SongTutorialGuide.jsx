import Card from 'react-bootstrap/Card';

export default function SongTutorialGuide({
    tutorial,
    hankActive = false,
    onToggleHank,
    onHankSlow,
}) {
    if (!tutorial) return null;
    const hank = tutorial.hankNotes;

    return (
        <Card className="bg-dark text-light border-secondary">
            <Card.Body>
                <Card.Title>{tutorial.sectionTitle}</Card.Title>
                <Card.Subtitle className="mb-3 text-secondary">{tutorial.level}</Card.Subtitle>
                {tutorial.publicDomain && (
                    <p className="mb-3" data-testid="public-domain-line">
                        {tutorial.publicDomain}
                    </p>
                )}
                <ol className="mb-3">
                    {tutorial.steps.map((step) => <li key={step} className="mb-2">{step}</li>)}
                </ol>
                {hank && (
                    <div
                        aria-label="Hank's notes"
                        style={{
                            marginBottom: '16px',
                            padding: '12px 14px',
                            borderRadius: '8px',
                            backgroundColor: '#1c1917',
                            border: '1px solid rgba(234, 179, 8, 0.45)',
                        }}
                    >
                        <div style={{ fontWeight: 800, letterSpacing: '0.04em', marginBottom: '6px' }}>
                            {hank.title || "Hank's notes"}
                        </div>
                        <p style={{ marginBottom: hank.startNote ? '10px' : 0 }}>{hank.why}</p>
                        {hank.startNote && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                            <button
                                type="button"
                                aria-pressed={hankActive}
                                onClick={onToggleHank}
                                style={{
                                    padding: '8px 14px',
                                    fontSize: '16px',
                                    borderRadius: '6px',
                                    border: 'none',
                                    color: '#fff',
                                    backgroundColor: hankActive ? '#b45309' : '#0f766e',
                                }}
                            >
                                {hank.label} {hankActive ? '■' : '▶'}
                            </button>
                            <button
                                type="button"
                                onClick={onHankSlow}
                                style={{
                                    padding: '8px 14px',
                                    fontSize: '16px',
                                    borderRadius: '6px',
                                    border: 'none',
                                    color: '#fff',
                                    backgroundColor: '#198754',
                                }}
                            >
                                Slow practice {hank.practiceTempo} BPM
                            </button>
                        </div>
                        )}
                    </div>
                )}
                <small className="d-block text-secondary">
                    {tutorial.attribution}{' '}
                    <a href={tutorial.sourceUrl} target="_blank" rel="noreferrer">Source score</a>
                    {' · '}
                    <a href={tutorial.licenseUrl} target="_blank" rel="noreferrer">{tutorial.license}</a>
                    <br />
                    {tutorial.changes}
                </small>
            </Card.Body>
        </Card>
    );
}
