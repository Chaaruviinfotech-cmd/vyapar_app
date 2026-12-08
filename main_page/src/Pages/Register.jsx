import React, { useEffect, useMemo, useState } from 'react';
import '../assets/css/auth.css';
import '../assets/mediaQuery/authMedia.css';
import { useDispatch, useSelector } from 'react-redux';
import { registerBusinessAction } from '../Services/Actions/authActions';
import { getStatesAction } from '../Services/Actions/masterActions';

const FALLBACK_STATES = [
  { state_name: 'Maharashtra', state_code: '27' },
  { state_name: 'Delhi', state_code: '07' },
  { state_name: 'Gujarat', state_code: '24' },
  { state_name: 'Karnataka', state_code: '29' },
  { state_name: 'Uttar Pradesh', state_code: '09' },
  { state_name: 'Rajasthan', state_code: '08' },
];

const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

const FEATURES = [
  { icon: '🧾', title: 'GST Ready Billing', text: 'Invoice, HSN/SAC aur tax auto-calculate' },
  { icon: '💬', title: 'WhatsApp QR Scan', text: 'Bill seedha customer ko WhatsApp par bhejein' },
  { icon: '📦', title: 'Inventory Tracking', text: 'Stock aur items ek hi jagah manage karein' },
  { icon: '📱', title: 'Multi-Device', text: 'Mobile aur laptop dono par chalayein' },
];

function getPasswordStrength(pw) {
  if (!pw) return { score: 0, label: '' };
  let score = 0;
  if (pw.length >= 6) score++;
  if (pw.length >= 10) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) score++;
  const labels = ['Weak', 'Fair', 'Good', 'Strong'];
  return { score, label: labels[Math.max(score - 1, 0)] };
}

function Register({ onRegisterSuccess = () => {}, onSwitchToLogin = () => {} }) {
  const { states } = useSelector((state) => state.master);

  const dispatch = useDispatch();
  const [formData, setFormData] = useState({
    businessName: '',
    ownerName: '',
    phone: '',
    email: '',
    gstin: '',
    state: 'Maharashtra (27)',
    city: '',
    pincode: '',
    address: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [statesList, setStatesList] = useState(states || []);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

// console.log("statesList",statesList);


  const stateOptions = useMemo(() => {
    const list = states?.length ? states : statesList?.length ? statesList : FALLBACK_STATES;
    return list.map((s) => ({
      value: `${s.state_name} (${s.state_code})`,
      code: String(s.state_code),
      label: `${s.state_name} (${s.state_code})`,
    }));
  }, [states, statesList]);

  const strength = getPasswordStrength(formData.password);
  const passwordMismatch =
    formData.confirmPassword && formData.password !== formData.confirmPassword;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // GSTIN ke pehle 2 digit se state apne aap select ho jayegi
  const handleGstinChange = (e) => {
    const value = e.target.value.toUpperCase();
    const next = { ...formData, gstin: value };
    if (value.length >= 2) {
      const match = stateOptions.find((s) => s.code === value.slice(0, 2));
      if (match) next.state = match.value;
    }
    setFormData(next);
  };

  const handleSubmit = async (e) => {

    e.preventDefault();
    setError('');

    if (formData.businessName.trim().length < 2) {
      return setError('Business Name must be at least 2 characters long.');
    }
    if (!/^\d{10}$/.test(formData.phone.trim())) {
      return setError('Please enter a valid 10-digit mobile number.');
    }
    if (formData.gstin.trim() && !GSTIN_REGEX.test(formData.gstin.trim().toUpperCase())) {
      return setError('Invalid GSTIN format (e.g. 27ABCDE1234F1Z5).');
    }
    if (formData.password.length < 6) {
      return setError('Password must be at least 6 characters long.');
    }
    if (formData.password !== formData.confirmPassword) {
      return setError('Passwords do not match.');
    }
    
    setLoading(true);
    const data = await dispatch( registerBusinessAction({...formData, gstin: formData.gstin.trim().toUpperCase(),}));
    console.log(">>>>>",data);
    setLoading(false);

    if (!data?.success) {
      setError(data?.message || 'Registration failed');
    } else {
      onRegisterSuccess();
    }
  };

  const handleGetState = () => {
    dispatch(getStatesAction()).then((res) => {
      if (res?.success && Array.isArray(res.states)) {
        setStatesList(res.states);
      }
    });
  };

  useEffect(() => {
    if (!states.length) {
      handleGetState();
    }
  }, [states.length]);

  return (
    <div className="reg-page">
      <div className="reg-card auth-card-anim">
        {/* LEFT PANEL */}
        <aside className="reg-left">
          <span className="reg-circle reg-circle-1" />
          <span className="reg-circle reg-circle-2" />

          <div className="reg-left-top">
            <div className="reg-brand">
              <span className="reg-brand-icon">🏢</span>
              <span className="reg-brand-name">Vyapar Setup</span>
            </div>

            <h2 className="reg-hero-title">
              Apna Digital Vyapar <span>Shuru Karein</span>
            </h2>
            <p className="reg-hero-text">
              Sirf 1 minute me apni company register karein, phir Login karke WhatsApp QR scan
              aur billing start karein.
            </p>

            <ul className="reg-features">
              {FEATURES.map((f) => (
                <li key={f.title}>
                  <span className="reg-feature-icon">{f.icon}</span>
                  <div>
                    <strong>{f.title}</strong>
                    <small>{f.text}</small>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="reg-badges">
            <span>✓ Free Setup</span>
            <span>✓ GST Ready</span>
            <span>✓ Multi-Device</span>
          </div>
        </aside>

        {/* RIGHT PANEL */}
        <form className="reg-form" onSubmit={handleSubmit} noValidate>
          <div className="reg-form-head">
            <h3>Business Registration</h3>
            <p>Apni company ki details bharein</p>
          </div>

          {error && <div className="reg-error">⚠️ {error}</div>}

          {/* SECTION 1 */}
          <section className="reg-section">
            <div className="reg-section-title">
              <span className="reg-step">1</span>
              <h4>Business Details</h4>
            </div>
            <div className="reg-grid reg-grid-2">
              <div className="reg-field">
                <label>Business / Shop Name *</label>
                <div className="reg-input-wrap">
                  <span className="reg-input-icon">🏪</span>
                  <input type="text" name="businessName" placeholder="e.g. Sharma Enterprises" value={formData.businessName} onChange={handleChange} required />
                </div>
              </div>
              <div className="reg-field">
                <label>Owner Name *</label>
                <div className="reg-input-wrap">
                  <span className="reg-input-icon">👤</span>
                  <input type="text" name="ownerName" placeholder="e.g. Rahul Sharma" value={formData.ownerName} onChange={handleChange} required />
                </div>
              </div>
              <div className="reg-field">
                <label>Mobile Number (WhatsApp) *</label>
                <div className="reg-input-wrap">
                  <span className="reg-input-icon">📞</span>
                  <input type="tel" name="phone" maxLength={10} placeholder="e.g. 9876543210" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value.replace(/\D/g, '') })} required />
                </div>
              </div>
              <div className="reg-field">
                <label>Email Address</label>
                <div className="reg-input-wrap">
                  <span className="reg-input-icon">✉️</span>
                  <input type="email" name="email" placeholder="e.g. shop@gmail.com" value={formData.email} onChange={handleChange} />
                </div>
              </div>
              <div className="reg-field reg-span-2">
                <label>GSTIN Number <em>(Optional)</em></label>
                <div className="reg-input-wrap">
                  <span className="reg-input-icon">🧾</span>
                  <input type="text" name="gstin" maxLength={15} placeholder="e.g. 27ABCDE1234F1Z5" value={formData.gstin} onChange={handleGstinChange} style={{ textTransform: 'uppercase' }} />
                </div>
                <small className="reg-hint">GSTIN ke pehle 2 digit se State apne aap select ho jayegi.</small>
              </div>
            </div>
          </section>

          {/* SECTION 2 */}
          <section className="reg-section">
            <div className="reg-section-title">
              <span className="reg-step">2</span>
              <h4>Business / Shop Address</h4>
            </div>
            <div className="reg-grid reg-grid-3">
              <div className="reg-field">
                <label>State *</label>
                <div className="reg-input-wrap">
                  <span className="reg-input-icon">📍</span>
                  <select name="state" value={formData.state} onChange={handleChange}>
                    {stateOptions.map((s) => (
                      <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="reg-field">
                <label>City</label>
                <div className="reg-input-wrap">
                  <span className="reg-input-icon">🏙️</span>
                  <input type="text" name="city" placeholder="e.g. Mumbai" value={formData.city} onChange={handleChange} />
                </div>
              </div>
              <div className="reg-field">
                <label>Pincode</label>
                <div className="reg-input-wrap">
                  <span className="reg-input-icon">📮</span>
                  <input type="text" name="pincode" maxLength={6} placeholder="e.g. 400001" value={formData.pincode} onChange={(e) => setFormData({ ...formData, pincode: e.target.value.replace(/\D/g, '') })} />
                </div>
              </div>
            </div>
            <div className="reg-field" style={{ marginTop: 12 }}>
              <label>Area / Location</label>
              <textarea name="address" rows="2" placeholder="Shop No, Market, Landmark..." value={formData.address} onChange={handleChange} />
            </div>
          </section>

          {/* SECTION 3 */}
          <section className="reg-section">
            <div className="reg-section-title">
              <span className="reg-step">3</span>
              <h4>Create Strong Password</h4>
            </div>
            <div className="reg-grid reg-grid-2">
              <div className="reg-field">
                <label>Password *</label>
                <div className="reg-input-wrap">
                  <span className="reg-input-icon">🔒</span>
                  <input type={showPassword ? 'text' : 'password'} name="password" placeholder="Min 6 characters" value={formData.password} onChange={handleChange} required />
                  <button type="button" className="reg-eye" onClick={() => setShowPassword((p) => !p)}>
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
                {formData.password && (
                  <div className="reg-strength">
                    <div className="reg-strength-bars">
                      {[1, 2, 3, 4].map((i) => (
                        <span key={i} className={i <= strength.score ? `on s${strength.score}` : ''} />
                      ))}
                    </div>
                    <small>{strength.label}</small>
                  </div>
                )}
              </div>
              <div className="reg-field">
                <label>Confirm Password *</label>
                <div className={`reg-input-wrap ${passwordMismatch ? 'has-error' : ''}`}>
                  <span className="reg-input-icon">🔑</span>
                  <input type={showConfirm ? 'text' : 'password'} name="confirmPassword" placeholder="Re-enter password" value={formData.confirmPassword} onChange={handleChange} required />
                  <button type="button" className="reg-eye" onClick={() => setShowConfirm((p) => !p)}>
                    {showConfirm ? 'Hide' : 'Show'}
                  </button>
                </div>
                {passwordMismatch && <small className="reg-field-error">Passwords do not match</small>}
              </div>
            </div>
          </section>

          <div className="reg-footer">
            <div className="reg-login-text">
              Already have an account?{' '}
              <button type="button" onClick={onSwitchToLogin}>Login</button>
            </div>
            <button type="submit" disabled={loading} className="reg-submit">
              {loading ? 'Registering...' : 'Register Business ➔'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Register;