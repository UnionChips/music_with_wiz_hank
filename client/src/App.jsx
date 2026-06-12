import React, { useState } from 'react';
import Container from 'react-bootstrap/Container';
import { ToddlerApp } from './components/ToddlerApp';
import { AdminGate } from './components/AdminGate';
import { SignupAdmin } from './components/SignupAdmin';

function App() {
  const [page, setPage] = useState('home');
  const [authorized, setAuthorized] = useState(false);

  const returnHome = () => {
    setPage('home');
  };

  const unlock = () => {
    setAuthorized(true);
    setPage('signups');
  };

  return (
    <Container fluid className="p-0">
      {/* 1. Show the Toddler App main page when state is 'home' */}
      {page === 'home' && (
        <ToddlerApp onAdminRequest={() => setPage('admin')} />
      )}
      
      {/* 2. Show the Admin Gate when state is 'admin' */}
      {page === 'admin' && (
        <AdminGate onAuthorized={unlock} onCancel={returnHome} />
      )}
      
      {/* 3. Show the Signup Admin page when state is 'signups' AND authorized */}
      {page === 'signups' && authorized && (
        <SignupAdmin onBack={returnHome} />
      )}
    </Container>
  );
}

export default App;