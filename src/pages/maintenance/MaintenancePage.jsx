import { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { maintenanceAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Wrench, Plus, Eye, X, AlertCircle } from 'lucide-react';

const ISSUE_TYPES = ['Plumbing','Electrical','HVAC','Roofing','Painting','Security','Appliance','Pest Control','Other'];
const PRIORITIES  = ['Low','Medium','High','Emergency'];
const STATUS_BADGE = { Pending: 'badge-warning', 'In Progress': 'badge-primary', Completed: 'badge-success', Cancelled: 'badge-muted' };

export default function MaintenancePage() {
  const { isTenant, isAdmin } = useAuth();
  const [tickets, setTickets]   = useState([]);
  const [total, setTotal]       = useState(0);
  const [loading, setLoading]   = useState(true);
  const [filter, setFilter]     = useState('');
  const [showModal, setShowModal] = useState(false);

  const fetch = async () => {
    setLoading(true);
    try {
      const params = filter ? { status: filter } : {};
      const { data } = await maintenanceAPI.getAll(params);
      setTickets(data.data); setTotal(data.total);
    } catch { /* silent */ }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, [filter]);

  return (
    <div className="slide-up">
      <div className="page-header flex justify-between items-center flex-wrap gap-4">
        <div>
          <h1 className="page-title font-display">Maintenance</h1>
          <p className="page-subtitle">{total} ticket{total !== 1 ? 's' : ''} total</p>
        </div>
        {isTenant && (
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <Plus size={16} /> New Request
          </button>
        )}
      </div>

      {/* Status filters */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {['', 'Pending', 'In Progress', 'Completed', 'Cancelled'].map(s => (
          <button key={s} className={`btn btn-sm ${filter === s ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setFilter(s)}>
            {s || 'All'}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="loading-page" style={{ minHeight: '40vh' }}><div className="spinner" /></div>
      ) : tickets.length === 0 ? (
        <div className="empty-state">
          <Wrench size={48} className="empty-state-icon" />
          <h3>No tickets found</h3>
          <p>{isTenant ? 'Submit a maintenance request and your landlord will be notified.' : 'Tenant maintenance requests will appear here.'}</p>
          {isTenant && <button className="btn btn-primary" onClick={() => setShowModal(true)}><Plus size={15} /> Submit Request</button>}
        </div>
      ) : (
        <div className="card">
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Issue Type</th>
                  {!isTenant && <th>Tenant</th>}
                  <th>Property</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {tickets.map(t => (
                  <tr key={t._id}>
                    <td>
                      <div className="font-medium" style={{ color: 'var(--text-primary)' }}>{t.issueType}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t.description?.slice(0, 50)}…</div>
                    </td>
                    {!isTenant && <td>{t.tenant?.name ?? '—'}</td>}
                    <td>{t.property?.title ?? '—'}</td>
                    <td>
                      <span className={`badge ${t.priority === 'Emergency' ? 'badge-danger' : t.priority === 'High' ? 'badge-warning' : 'badge-muted'}`}>
                        {t.priority}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${STATUS_BADGE[t.status] ?? 'badge-muted'}`}>{t.status}</span>
                    </td>
                    <td style={{ fontSize: 12 }}>
                      {new Date(t.createdAt).toLocaleDateString('en-GB', { day:'numeric', month:'short', year:'numeric' })}
                    </td>
                    <td>
                      <Link to={`/maintenance/${t._id}`} className="btn btn-ghost btn-icon" title="View">
                        <Eye size={15} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showModal && (
        <NewTicketModal
          onClose={() => setShowModal(false)}
          onCreated={t => { setTickets(ts => [t, ...ts]); setTotal(n => n + 1); setShowModal(false); }}
        />
      )}
    </div>
  );
}

function NewTicketModal({ onClose, onCreated }) {
  const [form, setForm]     = useState({ issueType: 'Other', description: '', priority: 'Medium' });
  const [files, setFiles]   = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState('');
  const fileRef             = useRef();

  const handleSubmit = async e => {
    e.preventDefault();
    if (!form.description) { setError('Please describe the issue.'); return; }
    setLoading(true); setError('');
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      files.forEach(f => fd.append('images', f));
      const { data } = await maintenanceAPI.create(fd);
      onCreated(data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit request.');
    } finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">New Maintenance Request</h2>
          <button className="btn-icon btn-ghost" onClick={onClose}><X size={18} /></button>
        </div>
        {error && <div className="alert alert-danger mb-4"><AlertCircle size={15} />{error}</div>}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="form-group">
              <label className="form-label">Issue Type</label>
              <select className="form-select" value={form.issueType}
                onChange={e => setForm(f => ({ ...f, issueType: e.target.value }))}>
                {ISSUE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Priority</label>
              <select className="form-select" value={form.priority}
                onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}>
                {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Description *</label>
            <textarea className="form-textarea" rows={4} placeholder="Describe the issue in detail…"
              value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
          </div>
          <div className="form-group">
            <label className="form-label">Photos (optional, up to 5)</label>
            <input ref={fileRef} type="file" multiple accept="image/*" style={{ display: 'none' }}
              onChange={e => setFiles(Array.from(e.target.files).slice(0, 5))} />
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => fileRef.current.click()}>
              Upload Photos
            </button>
            {files.length > 0 && <span className="text-secondary text-sm mt-1">{files.length} photo(s) selected</span>}
          </div>
          <div className="flex gap-3 justify-end mt-2">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <><span className="spinner spinner-sm" /> Submitting…</> : 'Submit Request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
