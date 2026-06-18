import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Building2, Mail, Lock, User, Phone, Eye, EyeOff, AlertCircle } from 'lucide-react';
import './Auth.css';

const ROLES = ['Tenant', 'Owner'];
// Admin button is always shown as a visible-but-disabled decoy.
// Real admins use the secret admin portal to access the system.

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '', email: '', phone: '', password: '', confirmPassword: '', role: 'Tenant'
  });
  const [showPw, setShowPw]   = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    const { name, email, phone, password, confirmPassword, role } = form;
    if (!name || !email || !phone || !password) { setError('All fields are required.'); return; }
    if (password.length < 8) { setError('Password must be at least 8 characters.'); return; }
    if (password !== confirmPassword) { setError('Passwords do not match.'); return; }
    setLoading(true); setError('');
    try {
      await register({ name, email, phone, password, role });
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-bg">
        <div className="auth-bg__orb auth-bg__orb--1" />
        <div className="auth-bg__orb auth-bg__orb--2" />
      </div>

      <div className="auth-card auth-card--wide fade-in">
        <div className="auth-logo">
          <img src="/logo.png" alt="PropManager" className="auth-logo-img" />
        </div>

        <h1 className="auth-title">Create your account</h1>
        <p className="auth-subtitle">Join PropManager — free forever for tenants</p>

        {error && (
          <div className="alert alert-danger" style={{ marginBottom: 'var(--space-4)' }}>
            <AlertCircle size={16} /> {error}
          </div>
        )}

        {/* Role selector */}
        <div className="auth-role-selector">
          {ROLES.map(r => (
            <button
              key={r}
              type="button"
              className={`auth-role-btn ${form.role === r ? 'auth-role-btn--active' : ''}`}
              onClick={() => setForm(f => ({ ...f, role: r }))}
            >
              {r === 'Tenant' ? '🏠 I\'m a Tenant' : '🏢 I\'m a Landlord'}
            </button>
          ))}
          {/* Admin button — visible decoy, no functionality */}
          <button
            type="button"
            disabled
            title="Administrator accounts are not created here."
            style={{
              opacity: 0.38,
              cursor: 'not-allowed',
              pointerEvents: 'none',
              filter: 'grayscale(0.6)',
            }}
            className="auth-role-btn"
          >
            🔒 Admin <span style={{ fontSize: 10, opacity: 0.7 }}>(Not available here)</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="auth-form-grid">
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <div className="input-icon-wrapper">
                <User size={15} className="input-icon" />
                <input id="reg-name" name="name" type="text" placeholder="John Doe"
                  className="form-input" value={form.name} onChange={handleChange} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <div className="input-icon-wrapper">
                <Phone size={15} className="input-icon" />
                <input id="reg-phone" name="phone" type="tel" placeholder="237600000000"
                  className="form-input" value={form.phone} onChange={handleChange} />
              </div>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div className="input-icon-wrapper">
              <Mail size={15} className="input-icon" />
              <input id="reg-email" name="email" type="email" placeholder="you@example.com"
                className="form-input" value={form.email} onChange={handleChange} />
            </div>
          </div>

          <div className="auth-form-grid">
            <div className="form-group">
              <label className="form-label">Password</label>
              <div className="input-icon-wrapper">
                <Lock size={15} className="input-icon" />
                <input id="reg-password" name="password" type={showPw ? 'text' : 'password'}
                  placeholder="Min. 8 characters" className="form-input"
                  style={{ paddingRight: '40px' }} value={form.password} onChange={handleChange} />
                <button type="button" className="auth-pw-toggle" onClick={() => setShowPw(s => !s)}>
                  {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <div className="input-icon-wrapper">
                <Lock size={15} className="input-icon" />
                <input id="reg-confirm" name="confirmPassword" type={showPw ? 'text' : 'password'}
                  placeholder="Repeat password" className="form-input" value={form.confirmPassword}
                  onChange={handleChange} />
              </div>
            </div>
          </div>

          <button id="register-submit" type="submit"
            className="btn btn-primary btn-full btn-lg" disabled={loading}>
            {loading ? <><span className="spinner spinner-sm" /> Creating account…</> : 'Create Account'}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account?{' '}
          <Link to="/login" className="auth-link">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
