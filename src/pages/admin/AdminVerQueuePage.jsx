import { useEffect, useState } from 'react';
import { verificationAPI, getFileUrl } from '../../services/api';
import { CheckCircle, XCircle, Eye, FileText, User, Calendar, ShieldAlert, X, AlertCircle, Mail } from 'lucide-react';

export default function AdminVerQueuePage() {
  const [queue, setQueue]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [filter, setFilter]   = useState('Pending');

  const fetchQueue = async () => {
    setLoading(true);
    try {
      const { data } = await verificationAPI.getQueue({ status: filter });
      setQueue(data.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchQueue(); }, [filter]);

  const handleAction = async (id, action, notes) => {
    try {
      await verificationAPI.review(id, { action, reason: notes });
      setQueue(q => q.filter(item => item._id !== id));
      setSelected(null);
    } catch (err) {
      alert(err.response?.data?.message || 'Action failed.');
    }
  };

  return (
    <div className="slide-up">
      <div className="page-header flex justify-between items-center">
        <div>
          <h1 className="page-title font-display">Verification Queue</h1>
          <p className="page-subtitle">Review and approve landlord KYC applications</p>
        </div>
        <div className="flex gap-2">
          {['Pending', 'Approved', 'Rejected'].map(s => (
            <button key={s} className={`btn btn-sm ${filter === s ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setFilter(s)}>
              {s}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="loading-page" style={{ minHeight: '40vh' }}><div className="spinner" /></div>
      ) : queue.length === 0 ? (
        <div className="empty-state">
          <ShieldAlert size={48} className="empty-state-icon" />
          <h3>No {filter.toLowerCase()} applications</h3>
          <p>Everything is up to date!</p>
        </div>
      ) : (
        <div className="card">
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Legal Name</th>
                  <th>ID Type</th>
                  <th>ID Number</th>
                  <th>Email Verified</th>
                  <th>Submitted</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {queue.map(item => (
                  <tr key={item._id}>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="avatar avatar-sm">{item.owner?.name?.[0]}</div>
                        <div>
                          <div className="font-medium" style={{ color: 'var(--text-primary)' }}>{item.owner?.name}</div>
                          <div className="text-muted" style={{ fontSize: 11 }}>{item.owner?.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>{item.fullLegalName}</td>
                    <td>{item.idType}</td>
                    <td className="font-mono" style={{ fontSize: 12 }}>{item.idNumber}</td>
                    <td>
                      {item.owner?.isEmailVerified
                        ? <span className="badge badge-success flex items-center gap-1" style={{ width: 'fit-content' }}><Mail size={10} /> Verified</span>
                        : <span className="badge badge-warning flex items-center gap-1" style={{ width: 'fit-content' }}><AlertCircle size={10} /> Unverified</span>}
                    </td>
                    <td style={{ fontSize: 12 }}>
                      {new Date(item.createdAt).toLocaleDateString('en-GB', { day:'numeric', month:'short' })}
                    </td>
                    <td>
                      <span className={`badge ${item.status === 'Approved' ? 'badge-success' : item.status === 'Rejected' ? 'badge-danger' : 'badge-warning'}`}>
                        {item.status}
                      </span>
                    </td>
                    <td>
                      <button className="btn btn-ghost btn-icon" title="Review" onClick={() => setSelected(item)}>
                        <Eye size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selected && (
        <ReviewModal
          item={selected}
          onClose={() => setSelected(null)}
          onAction={handleAction}
        />
      )}
    </div>
  );
}

const PREDEFINED_REJECTION_REASONS = [
  { label: '--- Select a standard rejection reason ---', value: '' },
  { label: 'KYC: Blurry/Illegible ID', value: 'The uploaded National ID/Passport image is too blurry or has excessive glare. Please upload a clear, high-resolution photo or scan.' },
  { label: 'KYC: Expired ID', value: 'The provided identification document has expired. Please upload a valid, unexpired National ID or Passport.' },
  { label: 'KYC: Incomplete document (cutoff)', value: 'The uploaded photo is cutoff. Please ensure the entire ID document is visible, including all four edges.' },
  { label: 'KYC: Legal Name Mismatch', value: 'The legal name provided in the application form does not match the name displayed on the uploaded identification card.' },
  { label: 'KYC: ID Number Typo/Mismatch', value: 'The ID number entered in the form does not match the ID number displayed on the document. Please check for typos and resubmit.' },
  { label: 'Property: No Proof of Ownership', value: 'The uploaded document does not prove ownership of the listed properties. Please upload a Land Registry certificate, Property Deed, or official tax registry document listing you as the owner.' },
  { label: 'Property: Unauthorized Representative', value: 'The deed is in another person\'s name. If you are managing this property on behalf of the owner, please upload a signed Power of Attorney or management contract.' },
  { label: 'Property: Missing Stamp/Signatures', value: 'The property documents appear incomplete or draft-only because they lack official government stamps, notarization, or registrar signatures.' },
  { label: 'Property: No documents uploaded', value: 'You did not upload any property documents. Please submit both your personal identification AND proof of property ownership.' }
];

function ReviewModal({ item, onClose, onAction }) {
  const [notes, setNotes] = useState('');
  const [processing, setProcessing] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);

  const perform = async (action) => {
    setProcessing(true);
    await onAction(item._id, action, notes);
    setProcessing(false);
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 700 }}>
        <div className="modal-header">
          <h2 className="modal-title">Review Verification</h2>
          <button className="btn-icon btn-ghost" onClick={onClose}><X size={18} /></button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-6)' }} className="mb-6">
          <div>
            <div className="font-semibold text-sm mb-3 text-muted uppercase tracking-wider">Applicant Info</div>
            <div className="flex flex-col gap-2">
              <div className="flex justify-between text-sm"><span className="text-secondary">Full Legal Name:</span> <span>{item.fullLegalName}</span></div>
              <div className="flex justify-between text-sm"><span className="text-secondary">ID Type:</span> <span>{item.idType}</span></div>
              <div className="flex justify-between text-sm"><span className="text-secondary">ID Number:</span> <span>{item.idNumber}</span></div>
              <div className="flex justify-between text-sm"><span className="text-secondary">Email:</span>
                <div className="flex items-center gap-2">
                  <span>{item.owner?.email}</span>
                  {item.owner?.isEmailVerified
                    ? <span className="badge badge-success flex items-center gap-1"><Mail size={10} /> Verified</span>
                    : <span className="badge badge-warning flex items-center gap-1"><AlertCircle size={10} /> Unverified</span>}
                </div>
              </div>
            </div>
          </div>
          <div>
            <div className="font-semibold text-sm mb-3 text-muted uppercase tracking-wider">Documents</div>
            <div className="flex flex-col gap-2">
              <div className="text-sm font-medium mb-1">KYC Files:</div>
              <div className="flex gap-2 flex-wrap">
                {item.kycDocumentUrls?.map((doc, i) => (
                  <button key={i} onClick={() => setPreviewUrl(getFileUrl(doc))} className="btn btn-secondary btn-xs">
                    <FileText size={12} /> View Doc {i + 1}
                  </button>
                ))}
              </div>
              {item.propertyDocUrls?.length > 0 && (
                <>
                  <div className="text-sm font-medium mb-1 mt-2">Property Files:</div>
                  <div className="flex gap-2 flex-wrap">
                    {item.propertyDocUrls.map((doc, i) => (
                      <button key={i} onClick={() => setPreviewUrl(getFileUrl(doc))} className="btn btn-secondary btn-xs">
                        <FileText size={12} /> View Prop {i + 1}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="form-group mb-4">
          <label className="form-label">Quick Rejection Template (Optional)</label>
          <select 
            className="form-select" 
            onChange={e => {
              if (e.target.value) {
                setNotes(prev => prev ? `${prev}\n${e.target.value}` : e.target.value);
              }
            }}
            defaultValue=""
          >
            {PREDEFINED_REJECTION_REASONS.map((reason, idx) => (
              <option key={idx} value={reason.value}>{reason.label}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Review Notes (visible to user)</label>
          <textarea className="form-textarea" placeholder="Reason for approval/rejection…"
            value={notes} onChange={e => setNotes(e.target.value)} />
        </div>

        <div className="flex gap-3 justify-end mt-6">
          <button className="btn btn-secondary" onClick={onClose} disabled={processing}>Cancel</button>
          <button className="btn btn-danger" onClick={() => perform('reject')} disabled={processing}>
            {processing ? '...' : <><XCircle size={15} /> Reject</>}
          </button>
          <button className="btn btn-success" onClick={() => perform('approve')} disabled={processing}>
            {processing ? '...' : <><CheckCircle size={15} /> Approve</>}
          </button>
        </div>
      </div>

      {previewUrl && (
        <DocPreviewModal url={previewUrl} onClose={() => setPreviewUrl(null)} />
      )}
    </div>
  );
}

function DocPreviewModal({ url, onClose }) {
  const [blobUrl, setBlobUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!url) return;
    let objectUrl = null;
    setLoading(true);
    setError(null);
    setBlobUrl(null);

    fetch(url, { credentials: 'include' })
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to load file (${res.status})`);
        return res.blob();
      })
      .then((blob) => {
        objectUrl = URL.createObjectURL(blob);
        setBlobUrl(objectUrl);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || 'Could not load the document.');
        setLoading(false);
      });

    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [url]);

  if (!url) return null;

  const isPdf = url.toLowerCase().endsWith('.pdf');
  const isImage = /\.(jpg|jpeg|png|webp|gif|svg)$/i.test(url.split('?')[0]);

  return (
    <div className="modal-overlay" style={{ zIndex: 1100 }} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 850, width: '95%', height: '85vh', display: 'flex', flexDirection: 'column', padding: 0 }}>
        <div className="modal-header" style={{ padding: 'var(--space-4) var(--space-6)', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 className="modal-title font-display text-lg">Document Viewer</h3>
          <button className="btn-icon btn-ghost" onClick={onClose}><X size={18} /></button>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center overflow-auto" style={{ minHeight: 0, background: 'var(--bg-secondary, #f8fafc)' }}>
          {loading && (
            <div className="text-center p-8">
              <div style={{ width: 40, height: 40, border: '3px solid var(--border-color)', borderTopColor: 'var(--primary-500)', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 16px' }} />
              <p className="text-muted text-sm">Loading document…</p>
            </div>
          )}

          {error && (
            <div className="text-center p-8">
              <FileText size={48} className="text-muted mx-auto mb-4" style={{ opacity: 0.4 }} />
              <p className="font-semibold mb-2 text-danger">Failed to load document</p>
              <p className="text-muted text-sm mb-4">{error}</p>
              <button className="btn btn-secondary" onClick={onClose}>Close</button>
            </div>
          )}

          {!loading && !error && blobUrl && (
            isImage ? (
              <div style={{ width: '100%', height: '100%', overflow: 'auto', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '24px' }}>
                <img
                  src={blobUrl}
                  alt="Document Preview"
                  style={{ maxWidth: '100%', height: 'auto', display: 'block', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-lg)' }}
                />
              </div>
            ) : isPdf ? (
              <iframe
                src={blobUrl}
                title="PDF Preview"
                style={{ width: '100%', flexGrow: 1, border: 'none', minHeight: '70vh' }}
              />
            ) : (
              <div className="text-center p-8">
                <FileText size={48} className="text-muted mx-auto mb-4" style={{ opacity: 0.4 }} />
                <p className="font-semibold mb-2">Preview not available</p>
                <p className="text-muted text-sm mb-4">This file type cannot be previewed inline.</p>
                <button className="btn btn-secondary" onClick={onClose}>Close</button>
              </div>
            )
          )}
        </div>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}

