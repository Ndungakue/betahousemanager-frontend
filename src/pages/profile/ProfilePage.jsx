import { useState, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { authAPI, verificationAPI, getFileUrl } from '../../services/api';
import {
  User, Mail, Shield, Lock, CheckCircle, AlertCircle, Save,
  Camera, Phone, ShieldCheck, ShieldAlert, Clock, RefreshCw, X, Upload, FileText, Edit3, Send
} from 'lucide-react';

// ─── Field classification ──────────────────────────────────────────────────────
// Non-critical: name, phone, avatar — always editable
// Critical/Verified (Owner only): legal name, ID type/number — require re-verification

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const isOwner = user?.role === 'Owner';

  return (
    <div className="slide-up">
      <div className="page-header">
        <h1 className="page-title font-display">My Profile</h1>
        <p className="page-subtitle">Manage your account settings and security</p>
      </div>

      <div className="flex flex-col gap-6">
        {/* Section 1: Personal Info */}
        <PersonalInfoSection user={user} updateUser={updateUser} />

        {/* Section 2: Verified Info — Owners only */}
        {isOwner && <VerifiedInfoSection user={user} />}

        {/* Section 3: Security */}
        <SecuritySection />
      </div>
    </div>
  );
}

// ─── Section 1: Personal Information ─────────────────────────────────────────
function PersonalInfoSection({ user, updateUser }) {
  const [form, setForm]       = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [avatar, setAvatar]   = useState(null);
  const [preview, setPreview] = useState(user?.avatar ? getFileUrl(user.avatar) : null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const [success, setSuccess] = useState('');

  // Email change sub-state
  const [showEmailForm, setShowEmailForm]   = useState(false);
  const [newEmail, setNewEmail]             = useState('');
  const [emailLoading, setEmailLoading]     = useState(false);
  const [emailError, setEmailError]         = useState('');
  const [emailSuccess, setEmailSuccess]     = useState('');

  const fileRef = useRef();

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setAvatar(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError(''); setSuccess('');
    try {
      const fd = new FormData();
      if (form.name !== user.name)           fd.append('name', form.name);
      if (form.phone !== (user.phone || '')) fd.append('phone', form.phone);
      if (avatar) fd.append('avatar', avatar);

      const { data } = await authAPI.updateProfile(fd);
      updateUser(data.user);
      setSuccess(data.message || 'Profile updated successfully.');
      setAvatar(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed.');
    } finally { setLoading(false); }
  };

  const handleEmailChange = async (e) => {
    e.preventDefault();
    setEmailLoading(true); setEmailError(''); setEmailSuccess('');
    try {
      const { data } = await authAPI.changeEmail({ newEmail });
      setEmailSuccess(data.message);
      setNewEmail('');
    } catch (err) {
      setEmailError(err.response?.data?.message || 'Failed to request email change.');
    } finally { setEmailLoading(false); }
  };

  return (
    <div className="card">
      <h2 className="font-semibold text-lg mb-6 flex items-center gap-2">
        <User size={18} color="var(--primary-400)" /> Personal Information
        <span className="text-muted text-sm font-normal ml-2">(Always editable)</span>
      </h2>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {/* Avatar */}
        <div className="flex items-center gap-5 mb-2 flex-wrap">
          <div style={{ position: 'relative', width: 80, height: 80 }}>
            {preview
              ? <img src={preview} alt="Avatar" style={{ width: 80, height: 80, borderRadius: '50%', objectFit: 'cover', border: '3px solid var(--primary-500)' }} />
              : <div className="avatar" style={{ width: 80, height: 80, fontSize: 28 }}>{user?.name?.[0]?.toUpperCase()}</div>
            }
            <button
              type="button"
              onClick={() => fileRef.current.click()}
              style={{
                position: 'absolute', bottom: 0, right: 0,
                background: 'var(--primary-500)', border: 'none', borderRadius: '50%',
                width: 26, height: 26, cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
              title="Change photo"
            >
              <Camera size={13} color="#fff" />
            </button>
          </div>
          <div>
            <div className="font-semibold">{user?.name}</div>
            <div className="text-secondary text-sm">{user?.email}</div>
            <div className="flex gap-2 mt-1">
              <span className="badge badge-primary">{user?.role}</span>
              {user?.isVerified && <span className="badge badge-success flex items-center gap-1"><CheckCircle size={10} /> Verified</span>}
              {user?.isEmailVerified
                ? <span className="badge badge-success flex items-center gap-1"><Mail size={10} /> Email Verified</span>
                : <span className="badge badge-warning flex items-center gap-1"><AlertCircle size={10} /> Email Unverified</span>}
            </div>
          </div>
          <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleAvatarChange} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-4)' }}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input className="form-input" value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
          </div>
          <div className="form-group">
            <label className="form-label">Phone Number</label>
            <input className="form-input" type="tel" placeholder="+237 6XX XXX XXX" value={form.phone}
              onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
          </div>
        </div>

        {error   && <div className="alert alert-danger"><AlertCircle size={15} />{error}</div>}
        {success && <div className="alert alert-success"><CheckCircle size={15} />{success}</div>}

        <div className="flex justify-end">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? <><span className="spinner spinner-sm" /> Saving…</> : <><Save size={15} /> Save Changes</>}
          </button>
        </div>
      </form>

      {/* ── Change Email ──────────────────────────────────────────── */}
      <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '24px 0 20px' }} />

      <div className="flex justify-between items-center mb-3">
        <div>
          <div className="font-semibold flex items-center gap-2">
            <Mail size={15} color="var(--primary-400)" /> Email Address
          </div>
          <div className="text-secondary text-sm mt-1">{user?.email}</div>
        </div>
        <button
          className="btn btn-secondary btn-sm"
          onClick={() => { setShowEmailForm(v => !v); setEmailError(''); setEmailSuccess(''); }}
        >
          <Edit3 size={13} /> Change Email
        </button>
      </div>

      {showEmailForm && (
        <form onSubmit={handleEmailChange} className="flex flex-col gap-3"
          style={{ padding: 16, borderRadius: 'var(--radius-md)', background: 'var(--bg-elevated)', border: '1px solid var(--border-color)' }}>
          <p className="text-secondary text-sm">
            Enter your new email address. We'll send a verification link to it.
            Your email won't change until you click the link.
          </p>
          <div className="form-group">
            <label className="form-label">New Email Address</label>
            <input className="form-input" type="email" placeholder="new@example.com"
              value={newEmail} onChange={e => setNewEmail(e.target.value)} required />
          </div>
          {emailError   && <div className="alert alert-danger"><AlertCircle size={15} />{emailError}</div>}
          {emailSuccess && <div className="alert alert-success"><CheckCircle size={15} />{emailSuccess}</div>}
          <div className="flex gap-3 justify-end">
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowEmailForm(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={emailLoading}>
              {emailLoading ? <><span className="spinner spinner-sm" /> Sending…</> : <><Send size={13} /> Send Verification Link</>}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

// ─── Section 2: Verified Information (Owners only) ───────────────────────────
function VerifiedInfoSection({ user }) {
  const [verification, setVerification] = useState(null);
  const [loading, setLoading]           = useState(false);
  const [showModal, setShowModal]       = useState(false);
  const [fetched, setFetched]           = useState(false);

  const fetchVerification = async () => {
    if (fetched) return;
    setLoading(true);
    try {
      const { data } = await verificationAPI.getStatus();
      setVerification(data.data);
    } catch { /* silent */ }
    finally { setLoading(false); setFetched(true); }
  };

  // Auto-fetch on mount for owners
  if (!fetched && !loading) fetchVerification();

  const statusConfig = {
    Approved:  { className: 'badge-success', icon: <ShieldCheck size={12} />, label: 'Approved' },
    Pending:   { className: 'badge-warning', icon: <Clock size={12} />,       label: 'Pending Review' },
    Rejected:  { className: 'badge-danger',  icon: <ShieldAlert size={12} />, label: 'Rejected' },
  };
  const statusInfo = verification ? statusConfig[verification.status] : null;

  return (
    <div className="card" style={{ borderColor: user?.isVerified ? 'rgba(16,185,129,0.3)' : 'rgba(245,158,11,0.25)' }}>
      <div className="flex justify-between items-start mb-4">
        <h2 className="font-semibold text-lg flex items-center gap-2">
          <ShieldCheck size={18} color={user?.isVerified ? 'var(--success-400, #10b981)' : 'var(--warning-400, #f59e0b)'} />
          Verified Identity Information
        </h2>
        {statusInfo && (
          <span className={`badge ${statusInfo.className} flex items-center gap-1`}>
            {statusInfo.icon} {statusInfo.label}
          </span>
        )}
      </div>

      {loading ? (
        <div className="flex items-center gap-2 text-secondary text-sm py-4">
          <span className="spinner spinner-sm" /> Loading verification data…
        </div>
      ) : !verification ? (
        <div className="alert alert-warning">
          <AlertCircle size={15} />
          No verification submission found. Please go to the <strong>Verification</strong> page to submit your identity documents.
        </div>
      ) : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 'var(--space-4)' }} className="mb-4">
            {[
              { label: 'Full Legal Name', value: verification.fullLegalName },
              { label: 'ID Type', value: verification.idType },
              { label: 'ID Number', value: verification.idNumber },
              { label: 'Date of Birth', value: verification.dateOfBirth ? new Date(verification.dateOfBirth).toLocaleDateString('en-GB') : '—' },
            ].map(({ label, value }) => (
              <div key={label} className="p-3 rounded" style={{ background: 'var(--bg-elevated)' }}>
                <div className="text-muted" style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</div>
                <div className="font-semibold mt-1">{value || '—'}</div>
              </div>
            ))}
          </div>

          {verification.status === 'Rejected' && verification.adminNotes && (
            <div className="alert alert-danger mb-4">
              <ShieldAlert size={15} />
              <div><strong>Rejection Reason:</strong> {verification.adminNotes}</div>
            </div>
          )}

          <div className="flex items-start gap-3 p-3 rounded mb-4"
            style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-color)' }}>
            <AlertCircle size={15} style={{ marginTop: 2, flexShrink: 0, color: 'var(--warning-400, #f59e0b)' }} />
            <p className="text-secondary text-sm">
              These fields are part of your verified identity. To request a change, you must re-submit
              your identity documents. The request will be reviewed by an administrator. Your current
              verified status remains active while the review is in progress.
            </p>
          </div>

          <div className="flex justify-end">
            <button className="btn btn-secondary" onClick={() => setShowModal(true)}>
              <RefreshCw size={14} /> Request Change to Verified Info
            </button>
          </div>
        </>
      )}

      {showModal && (
        <ResubmitVerificationModal
          current={verification}
          onClose={() => setShowModal(false)}
          onSuccess={(updated) => { setVerification(updated); setShowModal(false); }}
        />
      )}
    </div>
  );
}

// ─── Re-submission Modal ──────────────────────────────────────────────────────
function ResubmitVerificationModal({ current, onClose, onSuccess }) {
  const [form, setForm] = useState({
    fullLegalName: current?.fullLegalName || '',
    idType: current?.idType || 'National ID',
    idNumber: current?.idNumber || '',
  });
  const [kycFiles, setKycFiles]         = useState([]);
  const [propFiles, setPropFiles]       = useState([]);
  const [loading, setLoading]           = useState(false);
  const [error, setError]               = useState('');
  const kycRef  = useRef();
  const propRef = useRef();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!kycFiles.length) { setError('Please upload at least one KYC document.'); return; }
    setLoading(true); setError('');
    try {
      const fd = new FormData();
      fd.append('fullLegalName', form.fullLegalName);
      fd.append('idType', form.idType);
      fd.append('idNumber', form.idNumber);
      kycFiles.forEach(f => fd.append('kycDocuments', f));
      propFiles.forEach(f => fd.append('propertyDocuments', f));
      const { data } = await verificationAPI.submit(fd);
      onSuccess(data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Resubmission failed.');
    } finally { setLoading(false); }
  };

  const ID_TYPES = ['National ID', 'Passport', 'Residence Permit', 'Driver\'s License'];

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 560 }}>
        <div className="modal-header">
          <h2 className="modal-title">Request Change to Verified Info</h2>
          <button className="btn-icon btn-ghost" onClick={onClose}><X size={18} /></button>
        </div>

        <div className="alert alert-warning mb-4">
          <Clock size={15} />
          This will create a new verification request. An administrator will review your updated documents.
          Your current verified status remains active in the meantime.
        </div>

        {error && <div className="alert alert-danger mb-4"><AlertCircle size={15} />{error}</div>}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="form-group">
            <label className="form-label">Full Legal Name *</label>
            <input className="form-input" value={form.fullLegalName}
              onChange={e => setForm(f => ({ ...f, fullLegalName: e.target.value }))} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 'var(--space-4)' }}>
            <div className="form-group">
              <label className="form-label">ID Type *</label>
              <select className="form-select" value={form.idType}
                onChange={e => setForm(f => ({ ...f, idType: e.target.value }))}>
                {ID_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">ID Number *</label>
              <input className="form-input" value={form.idNumber}
                onChange={e => setForm(f => ({ ...f, idNumber: e.target.value }))} />
            </div>
          </div>

          {/* KYC Documents */}
          <div className="form-group">
            <label className="form-label flex items-center gap-1">
              <FileText size={13} /> KYC Documents * <span className="text-muted text-xs">(ID card, passport scan)</span>
            </label>
            <input ref={kycRef} type="file" multiple accept="image/*,.pdf" style={{ display: 'none' }}
              onChange={e => setKycFiles(Array.from(e.target.files))} />
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => kycRef.current.click()}>
              <Upload size={13} /> Upload ID Documents
            </button>
            {kycFiles.length > 0 && <span className="text-secondary text-sm mt-1">{kycFiles.length} file(s) selected</span>}
          </div>

          {/* Property Documents (optional) */}
          <div className="form-group">
            <label className="form-label flex items-center gap-1">
              <FileText size={13} /> Property Documents <span className="text-muted text-xs">(optional)</span>
            </label>
            <input ref={propRef} type="file" multiple accept="image/*,.pdf" style={{ display: 'none' }}
              onChange={e => setPropFiles(Array.from(e.target.files))} />
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => propRef.current.click()}>
              <Upload size={13} /> Upload Property Docs
            </button>
            {propFiles.length > 0 && <span className="text-secondary text-sm mt-1">{propFiles.length} file(s) selected</span>}
          </div>

          <div className="flex gap-3 justify-end mt-2">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <><span className="spinner spinner-sm" /> Submitting…</> : 'Submit for Review'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Section 3: Security & Password ──────────────────────────────────────────
function SecuritySection() {
  const [pass, setPass]       = useState({ current: '', new: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const [success, setSuccess] = useState('');

  const strength = (pw) => {
    if (!pw) return 0;
    let s = 0;
    if (pw.length >= 8) s++;
    if (/[A-Z]/.test(pw)) s++;
    if (/[0-9]/.test(pw)) s++;
    if (/[^A-Za-z0-9]/.test(pw)) s++;
    return s;
  };
  const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  const strengthColor = ['', '#ef4444', '#f59e0b', '#3b82f6', '#10b981'];
  const s = strength(pass.new);

  const handlePass = async (e) => {
    e.preventDefault();
    if (!pass.current) { setError('Current password is required.'); return; }
    if (pass.new.length < 8) { setError('New password must be at least 8 characters.'); return; }
    if (pass.new !== pass.confirm) { setError('New passwords do not match.'); return; }
    setLoading(true); setError(''); setSuccess('');
    try {
      await authAPI.changePassword({ currentPassword: pass.current, newPassword: pass.new });
      setPass({ current: '', new: '', confirm: '' });
      setSuccess('Password changed successfully.');
    } catch (err) {
      setError(err.response?.data?.message || 'Password change failed.');
    } finally { setLoading(false); }
  };

  return (
    <div className="card">
      <h2 className="font-semibold text-lg mb-6 flex items-center gap-2">
        <Shield size={18} color="var(--danger-400, #ef4444)" /> Security &amp; Password
      </h2>

      <form onSubmit={handlePass} className="flex flex-col gap-4" style={{ maxWidth: 420 }}>
        <div className="form-group">
          <label className="form-label">Current Password</label>
          <input className="form-input" type="password" placeholder="••••••••"
            value={pass.current} onChange={e => setPass(p => ({ ...p, current: e.target.value }))} />
        </div>

        <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '4px 0' }} />

        <div className="form-group">
          <label className="form-label">New Password</label>
          <input className="form-input" type="password" placeholder="••••••••"
            value={pass.new} onChange={e => setPass(p => ({ ...p, new: e.target.value }))} />
          {pass.new && (
            <div className="mt-1">
              <div style={{ display: 'flex', gap: 4, marginBottom: 4 }}>
                {[1,2,3,4].map(i => (
                  <div key={i} style={{ flex: 1, height: 4, borderRadius: 2, background: i <= s ? strengthColor[s] : 'var(--border-color)', transition: 'background 0.3s' }} />
                ))}
              </div>
              <span style={{ fontSize: 11, color: strengthColor[s] }}>{strengthLabel[s]}</span>
            </div>
          )}
        </div>
        <div className="form-group">
          <label className="form-label">Confirm New Password</label>
          <input className="form-input" type="password" placeholder="••••••••"
            value={pass.confirm} onChange={e => setPass(p => ({ ...p, confirm: e.target.value }))} />
          {pass.confirm && pass.new !== pass.confirm && (
            <span style={{ fontSize: 11, color: '#ef4444' }}>Passwords do not match</span>
          )}
        </div>

        {error   && <div className="alert alert-danger"><AlertCircle size={15} />{error}</div>}
        {success && <div className="alert alert-success"><CheckCircle size={15} />{success}</div>}

        <div className="flex justify-end">
          <button type="submit" className="btn btn-secondary" disabled={loading}>
            {loading ? <><span className="spinner spinner-sm" /> Saving…</> : <><Lock size={15} /> Change Password</>}
          </button>
        </div>
      </form>
    </div>
  );
}
