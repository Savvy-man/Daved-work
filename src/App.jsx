import React, { useState, useEffect } from 'react';
import Login from './pages/Login';
import Register from './pages/Register';
import VerifyEmail from './pages/VerifyEmail';
import Dashboard from './pages/Dashboard';

export default function App() {
  const [currentPage, setCurrentPage] = useState('login'); // 'login' | 'register' | 'verify-email' | 'dashboard'
  const [user, setUser] = useState(null);
  const [pendingEmail, setPendingEmail] = useState('');

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    if (storedToken && storedToken !== 'undefined' && storedToken !== 'null') {
      setCurrentPage('dashboard');
    }
  }, []);

  const handleAuthSuccess = (userData) => {
    setUser(userData);
    setCurrentPage('dashboard');
  };

  const handleNeedsVerification = (email) => {
    setPendingEmail(email);
    setCurrentPage('verify-email');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setCurrentPage('login');
  };

  if (currentPage === 'login') {
    return (
      <Login
        onLoginSuccess={handleAuthSuccess}
        onSwitchToRegister={() => setCurrentPage('register')}
        onNeedsVerification={handleNeedsVerification}
      />
    );
  }

  if (currentPage === 'register') {
    return (
      <Register
        onRegisterSuccess={handleAuthSuccess}
        onSwitchToLogin={() => setCurrentPage('login')}
        onNeedsVerification={handleNeedsVerification}
      />
    );
  }

  if (currentPage === 'verify-email') {
    return (
      <VerifyEmail
        initialEmail={pendingEmail}
        onVerified={handleAuthSuccess}
        onBackToLogin={() => setCurrentPage('login')}
      />
    );
  }

  return <Dashboard user={user} onLogout={handleLogout} />;
}
