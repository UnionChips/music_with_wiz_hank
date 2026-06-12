import Button from 'react-bootstrap/Button';
import Container from 'react-bootstrap/Container';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import { SignupListCard } from './TodoListCard';

export function SignupAdmin({ onBack }) {
    return (
        <Container className="signup-admin py-5">
            <Row className="justify-content-center mb-4">
                <Col xs={12} md={8} lg={6}>
                    <div className="d-flex justify-content-between align-items-center mb-3">
                        <div>
                            <h2 className="section-title">Member Signups</h2>
                            <p className="section-copy">Authorized staff can manage signups here.</p>
                        </div>
                        <Button variant="outline-secondary" onClick={onBack}>
                            Back
                        </Button>
                    </div>
                </Col>
            </Row>
            <Row className="justify-content-center">
                <Col xs={12} md={8} lg={6}>
                    <SignupListCard />
                </Col>
            </Row>
        </Container>
    );
}
