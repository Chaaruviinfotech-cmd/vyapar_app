import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { startAutoSync } from './Services/indexedDB/offlineSyncService';
import Home from './Pages/Home';
import Login from './Pages/Login';
import Register from './Pages/Register';

function App() {
  const [business, setBusiness] = useState(() => {
    const saved = localStorage.getItem('vyapar_business');
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    return startAutoSync();
  }, []);

  const handleLoginSuccess = (bizData) => {
    localStorage.setItem('vyapar_business', JSON.stringify(bizData));
    setBusiness(bizData);
  };

  const handleLogout = () => {
    localStorage.removeItem('vyapar_business');
    setBusiness(null);
  };

  return (
    <HashRouter>
      <Routes>
        <Route
          path="/login"
          element={
            business ? (
              <Navigate to="/" replace />
            ) : (
              <Login
                onLoginSuccess={handleLoginSuccess}
                onSwitchToRegister={() => (window.location.href = '/register')}
              />
            )
          }
        />

        <Route
          path="/register"
          element={
            business ? (
              <Navigate to="/" replace />
            ) : (
              <div className="auth-wrapper">
                <Register
                  onRegisterSuccess={() => {
                    alert('Registration successful! Please login with your mobile number and password.');
                    window.location.href = '/login';
                  }}
                  onSwitchToLogin={() => (window.location.href = '/login')}
                />
              </div>
            )
          }
        />

        <Route
          path="/*"
          element={
            business ? (
              <Home business={business} onLogout={handleLogout} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
      </Routes>
    </HashRouter>
  );
}

export default App;
