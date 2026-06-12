import { useState } from 'react';
import Button from 'react-bootstrap/Button';
import Form from 'react-bootstrap/Form';
import Alert from 'react-bootstrap/Alert';

const ACCESS_CODE = 'CDU2026';

export function AdminGate({ onAuthorized, onCancel }) {
    const [code, setCode] = useState('');
    const [error, setError] = useState(null);

    const submit = (event) => {
        event.preventDefault();
        if (code.trim() === ACCESS_CODE) {
            setError(null);
            onAuthorized();
        } else {
            setError('Access code is incorrect. Please try again.');
        }
    };

    return (
        <div className="admin-gate card p-4 shadow-sm">
            <h2 className="section-title">Staff Access</h2>
            <p className="section-copy">Enter the access code to view signups and member data.</p>
            {error && <Alert variant="danger">{error}</Alert>}
            <Form onSubmit={submit}>
                <Form.Group className="mb-3" controlId="accessCode">
                    <Form.Label>Access Code</Form.Label>
                    <Form.Control
                        type="password"
                        value={code}
                        onChange={(event) => setCode(event.target.value)}
                        placeholder="Enter code"
                        autoFocus
                    />
                </Form.Group>
                <div className="d-flex gap-2">
                    <Button type="submit" variant="primary">
                        Unlock
                    </Button>
                    <Button variant="outline-secondary" onClick={onCancel}>
                        Back
                    </Button>
                </div>
            </Form>
        </div>
    );
}
