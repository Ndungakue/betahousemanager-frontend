import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Mail, AlertCircle, CheckCircle } from 'lucide-react';
import { authAPI } from '../../services/api';
import './Auth.css';

export default function ForgotPasswordPage() {
  const [email, setEmail]     = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const [sent, setSent]       = useState(false);

  const handleSubmit = async e => {
    e.preventDefault();
    if (!email) { setError('Please enter your email address.'); return; }
    setLoading(true); setError('');
    try {
      await authAPI.forgotPassword({ email });
      setSent(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-page">
      <div className="auth-bg">
        <div className="auth-bg__orb auth-bg__orb--1" />
        <div className="auth-bg__orb auth-bg__orb--2" />
      </div>
      <div className="auth-card fade-in">
        <div className="auth-logo">
          <img src="/logo.png" alt="PropManager" className="auth-logo-img" />
        </div>

        {sent ? (
          <div className="auth-success">
            <div className="auth-success-icon"><CheckCircle size={32} /></div>
            <h2 className="auth-title" style={{marginBottom:0}}>Check your inbox</h2>
            <p className="auth-subtitle" style={{marginBottom:0}}>
              We've sent a password reset link to <strong>{email}</strong>. The link expires in 15 minutes.
            </p>
            <Link to="/login" className="btn btn-secondary btn-full" style={{marginTop:'var(--space-2)'}}>
              Back to Sign In
            </Link>
          </div>
        ) : (
          <>
            <h1 className="auth-title">Reset password</h1>
            <p className="auth-subtitle">Enter your email and we'll send you a reset link.</p>

            {error && (
              <div className="alert alert-danger" style={{marginBottom:'var(--space-4)'}}>
                <AlertCircle size={16} /> {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="auth-form">
              <div className="form-group">
                <label className="form-label">Email address</label>
                <div className="input-icon-wrapper">
                  <Mail size={15} className="input-icon" />
                  <input
                    id="forgot-email"
                    type="email"
                    placeholder="you@example.com"
                    className="form-input"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                  />
                </div>
              </div>
              <button id="forgot-submit" type="submit"
                className="btn btn-primary btn-full btn-lg" disabled={loading}>
                {loading ? <><span className="spinner spinner-sm" /> Sending…</> : 'Send Reset Link'}
              </button>
            </form>

            <p className="auth-footer">
              <Link to="/login" className="auth-link">← Back to Sign In</Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
