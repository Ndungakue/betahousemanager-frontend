import { useEffect, useState } from 'react';
import { leasesAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { FileText, Calendar, CheckCircle, Clock, XCircle, X, AlertCircle } from 'lucide-react';

const STATUS_BADGE = { Accepted: 'badge-success', Pending: 'badge-warning', Rejected: 'badge-danger', Terminated: 'badge-muted' };

export default function LeasesPage() {
  const { isAdmin } = useAuth();
  const [leases, setLeases]   = useState([]);
  const [total, setTotal]     = useState(0);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter]   = useState('');
  const [actionModal, setActionModal] = useState(null); // { lease, type: 'terminate' }

  const fetch = async () => {
    setLoading(true);
    try {
      const params = filter ? { status: filter } : {};
      const { data } = await leasesAPI.getAll(params);
      setLeases(data.data); setTotal(data.total);
    } catch { /* silent */ }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, [filter]);

  const handleTerminate = async (leaseId, reason) => {
    try {
      const { data } = await leasesAPI.updateStatus(leaseId, { action: 'terminate', reason });
      setLeases(ls => ls.map(l => l._id === leaseId ? data.data : l));
      setActionModal(null);
    } catch (err) { alert(err.response?.data?.message || 'Failed.'); }
  };

  return (
    <div className="slide-up">
      <div className="page-header flex justify-between items-start flex-wrap gap-4">
        <div>
          <h1 className="page-title font-display">Leases</h1>
          <p className="page-subtitle">{total} lease{total !== 1 ? 's' : ''} total</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {['', 'Pending', 'Accepted', 'Rejected', 'Terminated'].map(s => (
            <button key={s}
              className={`btn btn-sm ${filter === s ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setFilter(s)}>
              {s || 'All'}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="loading-page" style={{ minHeight: '40vh' }}>
          <div className="spinner" />
        </div>
      ) : leases.length === 0 ? (
        <div className="empty-state">
          <FileText size={48} className="empty-state-icon" />
          <h3>No leases found</h3>
          <p>Leases you generate will appear here. Go to a property to create one.</p>
        </div>
      ) : (
        <div className="card">
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Property</th>
                  <th>Tenant</th>
                  <th>Owner</th>
                  <th>Rent/mo</th>
                  <th>Period</th>
                  <th>Status</th>
                  {!isAdmin && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {leases.map(l => (
                  <tr key={l._id}>
                    <td className="font-medium" style={{ color: 'var(--text-primary)' }}>
                      {l.property?.title ?? '—'}
                    </td>
                    <td>{l.tenant?.name ?? '—'}</td>
                    <td>{l.owner?.name ?? '—'}</td>
                    <td>XAF {l.monthlyRent?.toLocaleString()}</td>
                    <td style={{ fontSize: 12 }}>
                      {new Date(l.startDate).toLocaleDateString('en-GB')} →{' '}
                      {new Date(l.endDate).toLocaleDateString('en-GB')}
                    </td>
                    <td>
                      <span className={`badge ${STATUS_BADGE[l.status] ?? 'badge-muted'}`}>
                        {l.status}
                      </span>
                    </td>
                    {!isAdmin && (
                      <td>
                        {l.status === 'Accepted' && (
                          <button className="btn btn-danger btn-sm"
                            onClick={() => setActionModal({ lease: l, type: 'terminate' })}>
                            Terminate
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {actionModal && (
        <TerminateModal
          lease={actionModal.lease}
          onClose={() => setActionModal(null)}
          onConfirm={reason => handleTerminate(actionModal.lease._id, reason)}
        />
      )}
    </div>
  );
}

function TerminateModal({ lease, onClose, onConfirm }) {
  const [reason, setReason] = useState('');
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">Terminate Lease</h2>
          <button className="btn-icon btn-ghost" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="alert alert-warning mb-4">
          <AlertCircle size={15} />
          This will immediately terminate the lease for <strong>{lease.tenant?.name}</strong> and mark the property as Vacant.
        </div>
        <div className="form-group">
          <label className="form-label">Reason (optional)</label>
          <textarea className="form-textarea" placeholder="Reason for termination…"
            value={reason} onChange={e => setReason(e.target.value)} />
        </div>
        <div className="flex gap-3 justify-end mt-4">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-danger" onClick={() => onConfirm(reason)}>Confirm Termination</button>
        </div>
      </div>
    </div>
  );
}
