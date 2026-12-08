import React, { useState } from 'react';
import '../assets/css/auth.css';
import '../assets/mediaQuery/authMedia.css';
import { useDispatch } from 'react-redux';
import { loginBusinessAction } from '../Services/Actions/authActions';

function Login({ onLoginSuccess = () => {}, onSwitchToRegister = () => {} }) {
  const dispatch = useDispatch();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!/^\d{10}$/.test(phone.trim())) {
      return setError('Please enter a valid 10-digit mobile number.');
    }
    if (password.length < 6) {
      return setError('Password must be at least 6 characters long.');
    }

    setLoading(true);
    const data = await dispatch(loginBusinessAction({ phone: phone.trim(), password }));
    setLoading(false);

    if (!data?.success) {
      setError(data?.message || 'Invalid phone number or password');
    } else {
      onLoginSuccess(data.business);
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '12px 14px',
    backgroundColor: '#F9FAFB',
    border: '1px solid #D1D5DB',
    borderRadius: '10px',
    color: '#111827',
    fontSize: '14px',
    outline: 'none',
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #FFFFFF 0%, #F0F9FF 55%, #E0F2FE 100%)',
        padding: '24px',
      }}
    >
      <div
        className="auth-card-anim"
        style={{
          width: '100%',
          maxWidth: '920px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          backgroundColor: '#FFFFFF',
          borderRadius: '20px',
          border: '1px solid #BAE6FD',
          boxShadow: '0 25px 50px rgba(2, 132, 199, 0.14)',
          overflow: 'hidden',
        }}
      >
        {/* LEFT SIDE: Image / Illustration Panel */}
        <div
          style={{
            background: 'linear-gradient(135deg, #0369A1 0%, #0284C7 50%, #38BDF8 100%)',
            padding: '40px 32px',
            color: '#FFFFFF',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '28px' }}>
              <span style={{ fontSize: '28px' }}>💼</span>
              <span style={{ fontSize: '20px', fontWeight: '700', letterSpacing: '0.5px' }}>
                Vyapar Billing Pro
              </span>
            </div>

            <div className="float-icon-anim" style={{ textAlign: 'center', margin: '18px 0' }}>
              <svg width="200" height="160" viewBox="0 0 220 170" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="20" y="15" width="180" height="135" rx="16" fill="rgba(255,255,255,0.14)" stroke="rgba(255,255,255,0.35)" strokeWidth="2" />
                <rect x="38" y="35" width="90" height="12" rx="6" fill="rgba(255,255,255,0.85)" />
                <rect x="38" y="57" width="144" height="8" rx="4" fill="rgba(255,255,255,0.4)" />
                <rect x="38" y="75" width="110" height="8" rx="4" fill="rgba(255,255,255,0.4)" />
                <rect x="38" y="102" width="65" height="28" rx="8" fill="#FFFFFF" />
                <text x="50" y="120" fill="#059669" fontSize="12" fontWeight="bold">₹ PAID ✓</text>
                <circle cx="165" cy="115" r="20" fill="#34D399" />
                <text x="156" y="121" fill="#065F46" fontSize="18" fontWeight="bold">💬</text>
              </svg>
            </div>

            <h3 style={{ fontSize: '22px', fontWeight: '700', margin: '12px 0 8px' }}>
              Smart GST Billing &amp; WhatsApp Khata
            </h3>
            <p style={{ fontSize: '13px', opacity: 0.9, lineHeight: '1.6', margin: 0 }}>
              Apni dukan ka hisab-kitab, purchase, aur GST bills seconds me banayein aur direct customer ke WhatsApp par bhejein.
            </p>
          </div>

          <div style={{ fontSize: '12px', opacity: 0.8, marginTop: '24px' }}>
            ✓ 100% Secure &nbsp;•&nbsp; ✓ Instant WhatsApp Bills &nbsp;•&nbsp; ✓ Easy Khata
          </div>
        </div>

        {/* RIGHT SIDE: Login Form */}
        <div style={{ padding: '44px 36px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <h2 style={{ margin: '0 0 6px 0', fontSize: '24px', fontWeight: '700', color: '#111827' }}>
            Welcome Back!
          </h2>
          <p style={{ margin: '0 0 24px 0', fontSize: '13.5px', color: '#6B7280' }}>
            Apne business account me login karein
          </p>

          <form onSubmit={handleSubmit}>
            {error && (
              <div
                style={{
                  backgroundColor: '#FEF2F2',
                  border: '1px solid #FECACA',
                  color: '#DC2626',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  fontSize: '12.5px',
                  marginBottom: '16px',
                }}
              >
                ⚠️ {error}
              </div>
            )}

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '12.5px', color: '#374151', marginBottom: '6px', fontWeight: '600' }}>
                Mobile Number *
              </label>
              <input
                type="tel"
                placeholder="e.g. 9876543210"
                maxLength={10}
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                required
                style={inputStyle}
              />
            </div>

            <div style={{ marginBottom: '22px' }}>
              <label style={{ display: 'block', fontSize: '12.5px', color: '#374151', marginBottom: '6px', fontWeight: '600' }}>
                Password *
              </label>
              <input
                type="password"
                placeholder="Minimum 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={inputStyle}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                background: 'linear-gradient(135deg, #0284C7 0%, #38BDF8 100%)',
                color: '#fff',
                border: 'none',
                padding: '13px',
                borderRadius: '10px',
                fontSize: '14.5px',
                fontWeight: '600',
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.7 : 1,
                boxShadow: '0 6px 18px rgba(2, 132, 199, 0.35)',
              }}
            >
              {loading ? 'Logging in...' : 'Login to Dashboard ➔'}
            </button>

            <div style={{ textAlign: 'center', marginTop: '22px', fontSize: '13px', color: '#6B7280' }}>
              Don&apos;t have a business account?{' '}
              <button
                type="button"
                onClick={onSwitchToRegister}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#0284C7',
                  fontWeight: '600',
                  cursor: 'pointer',
                  padding: 0,
                }}
              >
                Register Now
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Login;
