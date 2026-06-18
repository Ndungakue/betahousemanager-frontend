import { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { authAPI } from '../../services/api';
import { Mail, CheckCircle, AlertCircle, ArrowRight } from 'lucide-react';
import './Auth.css';

export default function VerifyEmailPage() {
  const { token } = useParams();
  const [status, setStatus] = useState('verifying'); // verifying, success, error
  const [message, setMessage] = useState('');
  const called = useRef(false);

  useEffect(() => {
    if (called.current) return;
    called.current = true;

    const verify = async () => {
      try {
        const { data } = await authAPI.verifyEmail(token);
        setStatus('success');
        setMessage(data.message || 'Email verified successfully!');
      } catch (err) {
        setStatus('error');
        setMessage(err.response?.data?.message || 'Verification failed. The link may be invalid or expired.');
      }
    };

    verify();
  }, [token]);

  return (
    <div className="auth-page">
      <div className="auth-bg">
        <div className="auth-bg__orb auth-bg__orb--1" />
        <div className="auth-bg__orb auth-bg__orb--2" />
      </div>

      <div className="auth-card fade-in" style={{ textAlign: 'center', padding: '40px 30px', margin: '0 auto' }}>
        <div style={{
          width: 64, height: 64, borderRadius: '50%', margin: '0 auto 24px',
          background: status === 'verifying' ? 'var(--primary-100)' : status === 'success' ? '#dcfce7' : '#fee2e2',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: status === 'verifying' ? 'var(--primary-500)' : status === 'success' ? '#16a34a' : '#dc2626'
        }}>
          {status === 'verifying' && <Mail size={32} className="pulse-anim" />}
          {status === 'success' && <CheckCircle size={32} />}
          {status === 'error' && <AlertCircle size={32} />}
        </div>

        <h1 className="auth-title mb-2">
          {status === 'verifying' && 'Verifying Email...'}
          {status === 'success' && 'Email Verified'}
          {status === 'error' && 'Verification Failed'}
        </h1>
        
        <p className="auth-subtitle mb-6">
          {status === 'verifying' ? 'Please wait while we confirm your email address.' : message}
        </p>

        {(status === 'success' || status === 'error') && (
          <Link to="/login" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
            Go to Login <ArrowRight size={16} />
          </Link>
        )}
      </div>

      <style>{`
        .pulse-anim { animation: pulse 1.5s infinite ease-in-out; }
        @keyframes pulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.5; transform: scale(0.9); } }
      `}</style>
    </div>
  );
}
