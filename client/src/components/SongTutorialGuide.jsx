import Card from 'react-bootstrap/Card';

export default function SongTutorialGuide({ tutorial }) {
    if (!tutorial) return null;

    return (
        <Card className="bg-dark text-light border-secondary">
            <Card.Body>
                <Card.Title>{tutorial.sectionTitle}</Card.Title>
                <Card.Subtitle className="mb-3 text-secondary">{tutorial.level}</Card.Subtitle>
                <ol className="mb-3">
                    {tutorial.steps.map((step) => <li key={step} className="mb-2">{step}</li>)}
                </ol>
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
