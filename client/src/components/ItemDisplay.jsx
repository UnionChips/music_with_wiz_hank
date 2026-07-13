import Container from 'react-bootstrap/Container';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Button from 'react-bootstrap/Button';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTrash } from '@fortawesome/free-solid-svg-icons/faTrash';
import './ItemDisplay.scss';

export function ItemDisplay({ item, onItemRemoval }) {
    const removeItem = () => {
        fetch(`/api/signups/${item.id}`, { method: 'DELETE' }).then(() =>
            onItemRemoval(item),
        );
    };

    return (
        <Container fluid className="item">
            <Row className="align-items-start">
                <Col xs="auto">
                    {item.image ? (
                        <img
                            className="signup-avatar"
                            src={item.image}
                            alt={item.username || item.name || 'Profile'}
                        />
                    ) : (
                        <div className="signup-avatar signup-avatar--placeholder" aria-hidden="true">
                            {(item.username || item.name || '?').charAt(0).toUpperCase()}
                        </div>
                    )}
                </Col>
                <Col className="name">
                    <h5 className="mb-0">{item.name}</h5>
                    {item.username && (
                        <div className="signup-username">@{item.username}</div>
                    )}
                </Col>
                <Col xs={2} className="text-center remove">
                    <Button
                        size="sm"
                        variant="link"
                        onClick={removeItem}
                        aria-label="Remove signup"
                    >
                        <FontAwesomeIcon
                            icon={faTrash}
                            className="text-danger"
                        />
                    </Button>
                </Col>
            </Row>
            <Row className="mt-2">
                <Col xs={12}>
                    <strong>Address:</strong> {item.address || '—'}
                </Col>
            </Row>
            <Row>
                <Col xs={6}>
                    <strong>Phone:</strong> {item.phone || '—'}
                </Col>
                <Col xs={6}>
                    <strong>Email:</strong> {item.email || '—'}
                </Col>
            </Row>
        </Container>
    );
}
