import { useState } from 'react';
import Button from 'react-bootstrap/Button';
import Form from 'react-bootstrap/Form';
import InputGroup from 'react-bootstrap/InputGroup';

export function AddItemForm({ onNewItem }) {
    const [name, setName] = useState('');
    const [address, setAddress] = useState('');
    const [phone, setPhone] = useState('');
    const [email, setEmail] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const submitNewItem = (e) => {
        e.preventDefault();
        setSubmitting(true);

        const options = {
            method: 'POST',
            body: JSON.stringify({ name, address, phone, email }),
            headers: { 'Content-Type': 'application/json' },
        };

        fetch('/api/signups', options)
            .then((r) => r.json())
            .then((item) => {
                onNewItem(item);
                setSubmitting(false);
                setName('');
                setAddress('');
                setPhone('');
                setEmail('');
            });
    };

    return (
        <Form onSubmit={submitNewItem}>
            <Form.Group className="mb-3" controlId="signupName">
                <Form.Label>Name</Form.Label>
                <Form.Control
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    type="text"
                    placeholder="Full name"
                    required
                />
            </Form.Group>
            <Form.Group className="mb-3" controlId="signupAddress">
                <Form.Label>Address</Form.Label>
                <Form.Control
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    type="text"
                    placeholder="Address"
                    required
                />
            </Form.Group>
            <Form.Group className="mb-3" controlId="signupPhone">
                <Form.Label>Phone</Form.Label>
                <Form.Control
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    type="tel"
                    placeholder="Phone number"
                    required
                />
            </Form.Group>
            <Form.Group className="mb-3" controlId="signupEmail">
                <Form.Label>Email</Form.Label>
                <Form.Control
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    type="email"
                    placeholder="Email address"
                    required
                />
            </Form.Group>
            <InputGroup className="mb-3">
                <Button
                    type="submit"
                    variant="success"
                    disabled={!name || !address || !phone || !email || submitting}
                    className={submitting ? 'disabled' : ''}
                >
                    {submitting ? 'Signing up...' : 'Sign up'}
                </Button>
            </InputGroup>
        </Form>
    );
}

