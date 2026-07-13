import { useRef, useState } from 'react';
import Button from 'react-bootstrap/Button';
import Form from 'react-bootstrap/Form';
import InputGroup from 'react-bootstrap/InputGroup';

const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB before base64 encoding

export function AddItemForm({ onNewItem }) {
    const [name, setName] = useState('');
    const [username, setUsername] = useState('');
    const [address, setAddress] = useState('');
    const [phone, setPhone] = useState('');
    const [email, setEmail] = useState('');
    const [image, setImage] = useState('');
    const [imageError, setImageError] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const fileInputRef = useRef(null);

    const clearImage = () => {
        setImage('');
        setImageError('');
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const onImageChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) {
            clearImage();
            return;
        }

        if (!file.type.startsWith('image/')) {
            setImageError('Please choose an image file (PNG, JPG, etc.).');
            setImage('');
            return;
        }

        if (file.size > MAX_IMAGE_BYTES) {
            setImageError('Image must be 2 MB or smaller.');
            setImage('');
            return;
        }

        setImageError('');
        const reader = new FileReader();
        reader.onload = () => {
            setImage(typeof reader.result === 'string' ? reader.result : '');
        };
        reader.onerror = () => {
            setImageError('Could not read that image. Try another file.');
            setImage('');
        };
        reader.readAsDataURL(file);
    };

    const submitNewItem = (e) => {
        e.preventDefault();
        setSubmitting(true);

        const options = {
            method: 'POST',
            body: JSON.stringify({ name, username, address, phone, email, image }),
            headers: { 'Content-Type': 'application/json' },
        };

        fetch('/api/signups', options)
            .then((r) => r.json())
            .then((item) => {
                onNewItem(item);
                setSubmitting(false);
                setName('');
                setUsername('');
                setAddress('');
                setPhone('');
                setEmail('');
                clearImage();
            })
            .catch(() => {
                setSubmitting(false);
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
            <Form.Group className="mb-3" controlId="signupUsername">
                <Form.Label>Username</Form.Label>
                <Form.Control
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    type="text"
                    placeholder="Username"
                    required
                    autoComplete="username"
                />
            </Form.Group>
            <Form.Group className="mb-3" controlId="signupImage">
                <Form.Label>Profile image</Form.Label>
                <Form.Control
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={onImageChange}
                />
                <Form.Text className="text-muted">
                    Optional. PNG or JPG up to 2 MB.
                </Form.Text>
                {imageError && (
                    <div className="text-danger small mt-1">{imageError}</div>
                )}
                {image && (
                    <div className="signup-image-preview mt-2">
                        <img src={image} alt="Profile preview" />
                        <Button
                            type="button"
                            variant="outline-secondary"
                            size="sm"
                            className="mt-2"
                            onClick={clearImage}
                        >
                            Remove image
                        </Button>
                    </div>
                )}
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
                    disabled={
                        !name ||
                        !username ||
                        !address ||
                        !phone ||
                        !email ||
                        submitting
                    }
                    className={submitting ? 'disabled' : ''}
                >
                    {submitting ? 'Signing up...' : 'Sign up'}
                </Button>
            </InputGroup>
        </Form>
    );
}
