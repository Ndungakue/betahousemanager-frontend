import { useEffect, useState, useRef } from 'react';
import { verificationAPI } from '../../services/api';
import { ShieldCheck, Upload, CheckCircle, Clock, X, AlertCircle } from 'lucide-react';

const ID_TYPES = ['National ID', 'Passport', 'Driver License'];

export default function VerificationPage() {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [form, setForm] = useState({ fullLegalName: '', idType: 'National ID', idNumber: '' });
  const kycRef = useRef();
  const propRef = useRef();
  const [kycFiles, setKycFiles] = useState([]);
  const [propFiles, setPropFiles] = useState([]);

  useEffect(() => {
    verificationAPI.getStatus()
      .then(({ data }) => setStatus(data.data))
      .catch(() => setStatus(null))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async e => {
    e.preventDefault();
    if (!form.fullLegalName || !form.idNumber || kycFiles.length === 0) {
      setError('Full name, ID number, and at least one KYC document are required.'); return;
    }
    setSubmitting(true); setError('');
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      kycFiles.forEach(f => fd.append('kycDocuments', f));
      propFiles.forEach(f => fd.append('propertyDocuments', f));
      const { data } = await verificationAPI.submit(fd);
      setStatus(data.data);
      setSuccess('Verification submitted! We\'ll review it within 24–48 hours.');
    } catch (err) {
      setError(err.response?.data?.message || 'Submission failed. Please try again.');
    } finally { setSubmitting(false); }
  };

  if (loading) return <div className="loading-page" style={{ minHeight: '60vh' }}><div className="spinner" /></div>;

  return (
    <div className="slide-up">
      <div className="page-header">
        <h1 className="page-title font-display">Landlord Verification</h1>
        <p className="page-subtitle">Complete KYC to unlock property listing and lease generation</p>
      </div>

      {/* Status Banner */}
      {status && (
        <div className={`alert ${status.status === 'Approved' ? 'alert-success' : status.status === 'Rejected' ? 'alert-danger' : 'alert-warning'} mb-8`}>
          {status.status === 'Approved' ? <CheckCircle size={16} /> : <Clock size={16} />}
          <div>
            <strong>Status: {status.status}</strong>
            {status.adminNotes && <div className="text-sm mt-1">{status.adminNotes}</div>}
            {status.status === 'Approved' && <div className="text-sm mt-1">Your account is fully verified. You can now list properties and generate leases.</div>}
          </div>
        </div>
      )}

      {/* Steps */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { step: 1, title: 'Submit KYC', desc: 'Provide ID and ownership documents', done: !!status },
          { step: 2, title: 'Under Review', desc: 'Admin verifies your documents', done: status?.status !== 'Pending' && !!status },
          { step: 3, title: 'Approved',    desc: 'Full platform access unlocked', done: status?.status === 'Approved' },
        ].map(({ step, title, desc, done }) => (
          <div key={step} className="card flex items-center gap-4" style={{ borderColor: done ? 'rgba(16,185,129,0.3)' : 'var(--bg-border)' }}>
            <div style={{
              width: 40, height: 40, borderRadius: '50%', flexShrink: 0,
              background: done ? 'rgba(16,185,129,0.15)' : 'var(--bg-elevated)',
              border: `2px solid ${done ? 'var(--success-400)' : 'var(--bg-border)'}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: done ? 'var(--success-400)' : 'var(--text-muted)',
              fontWeight: 700, fontSize: 14
            }}>
              {done ? <CheckCircle size={18} /> : step}
            </div>
            <div>
              <div className="font-semibold text-sm">{title}</div>
              <div className="text-secondary" style={{ fontSize: 12 }}>{desc}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Form — only show if no approved/pending status */}
      {(!status || status.status === 'Rejected') && (
        <div className="card" style={{ maxWidth: 600 }}>
          <h2 className="font-semibold text-lg mb-6">
            {status?.status === 'Rejected' ? 'Resubmit Verification' : 'Submit Verification Documents'}
          </h2>

          {error   && <div className="alert alert-danger mb-4"><AlertCircle size={15} />{error}</div>}
          {success && <div className="alert alert-success mb-4"><CheckCircle size={15} />{success}</div>}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="form-group">
              <label className="form-label">Full Legal Name *</label>
              <input className="form-input" placeholder="As it appears on your ID"
                value={form.fullLegalName} onChange={e => setForm(f => ({ ...f, fullLegalName: e.target.value }))} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="form-group">
                <label className="form-label">ID Type *</label>
                <select className="form-select" value={form.idType}
                  onChange={e => setForm(f => ({ ...f, idType: e.target.value }))}>
                  {ID_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">ID Number *</label>
                <input className="form-input" placeholder="e.g. 123456789"
                  value={form.idNumber} onChange={e => setForm(f => ({ ...f, idNumber: e.target.value }))} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">KYC Documents * <span className="text-muted">(ID front & back, max 2 files)</span></label>
              <input ref={kycRef} type="file" multiple accept=".jpg,.jpeg,.png,.pdf" style={{ display: 'none' }}
                onChange={e => setKycFiles(Array.from(e.target.files).slice(0, 2))} />
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => kycRef.current.click()}>
                <Upload size={14} /> Upload KYC Docs
              </button>
              {kycFiles.length > 0 && <span className="text-secondary text-sm mt-1">{kycFiles.length} file(s) selected</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Property Ownership Docs <span className="text-muted">(optional, max 3 files)</span></label>
              <input ref={propRef} type="file" multiple accept=".jpg,.jpeg,.png,.pdf" style={{ display: 'none' }}
                onChange={e => setPropFiles(Array.from(e.target.files).slice(0, 3))} />
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => propRef.current.click()}>
                <Upload size={14} /> Upload Property Docs
              </button>
              {propFiles.length > 0 && <span className="text-secondary text-sm mt-1">{propFiles.length} file(s) selected</span>}
            </div>

            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? <><span className="spinner spinner-sm" /> Submitting…</> : <><ShieldCheck size={15} /> Submit for Review</>}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
