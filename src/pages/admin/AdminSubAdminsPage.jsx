import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { adminAPI } from '../../services/api';
import {
  Shield, ShieldCheck, Plus, Edit3, UserX, UserCheck,
  CheckCircle, AlertCircle, X, Lock
} from 'lucide-react';

const ALL_PERMISSIONS = [
  { key: 'manageUsers',        label: 'Manage Users',        desc: 'Restrict or unrestrict user accounts' },
  { key: 'manageVerification', label: 'KYC Verification',    desc: 'Review & approve/reject landlord KYC' },
  { key: 'manageProperties',   label: 'Manage Properties',   desc: 'View and manage all property listings' },
  { key: 'manageLeases',       label: 'Manage Leases',       desc: 'View and manage all lease agreements' },
  { key: 'manageMaintenance',  label: 'Manage Maintenance',  desc: 'View and manage maintenance requests' },
  { key: 'viewAuditLogs',      label: 'View Audit Logs',     desc: 'Access the system audit trail' },
  { key: 'viewAnalytics',      label: 'View Analytics',      desc: 'View revenue and system analytics' },
];

export default function AdminSubAdminsPage() {
  const { user } = useAuth();
  const isSuperAdmin = user?.adminRole === 'SuperAdmin';

  const [subAdmins, setSubAdmins]   = useState([]);
  const [loading, setLoading]       = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [editing, setEditing]       = useState(null); // sub-admin being edited
  const [error, setError]           = useState('');
  const [success, setSuccess]       = useState('');

  const fetchSubAdmins = async () => {
    setLoading(true);
    try {
      const { data } = await adminAPI.getSubAdmins();
      setSubAdmins(data.data);
    } catch { /* silent */ }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchSubAdmins(); }, []);

  if (!isSuperAdmin) {
    return (
      <div className="slide-up">
        <div className="empty-state" style={{ paddingTop: 80 }}>
          <Lock size={48} className="empty-state-icon" />
          <h3>SuperAdmin Access Required</h3>
          <p>Only the SuperAdmin can manage sub-administrator accounts.</p>
        </div>
      </div>
    );
  }

  const handleDeactivate = async (id) => {
    if (!window.confirm('Deactivate this sub-admin? They will lose all access immediately.')) return;
    try {
      await adminAPI.deactivateSubAdmin(id);
      setSubAdmins(s => s.map(a => a._id === id ? { ...a, isRestricted: true } : a));
      setSuccess('Sub-admin deactivated.');
    } catch (err) { setError(err.response?.data?.message || 'Action failed.'); }
  };

  const handleReactivate = async (id) => {
    try {
      await adminAPI.reactivateSubAdmin(id);
      setSubAdmins(s => s.map(a => a._id === id ? { ...a, isRestricted: false } : a));
      setSuccess('Sub-admin reactivated.');
    } catch (err) { setError(err.response?.data?.message || 'Action failed.'); }
  };

  return (
    <div className="slide-up">
      <div className="page-header flex justify-between items-center">
        <div>
          <h1 className="page-title font-display flex items-center gap-2">
            <ShieldCheck size={22} color="var(--primary-400)" /> Sub-Admin Management
          </h1>
          <p className="page-subtitle">Create and manage sub-administrator accounts with limited permissions</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
          <Plus size={15} /> Create Sub-Admin
        </button>
      </div>

      {error   && <div className="alert alert-danger mb-4"><AlertCircle size={15} />{error}</div>}
      {success && <div className="alert alert-success mb-4"><CheckCircle size={15} />{success}</div>}

      {loading ? (
        <div className="loading-page" style={{ minHeight: '30vh' }}><div className="spinner" /></div>
      ) : subAdmins.length === 0 ? (
        <div className="empty-state">
          <Shield size={48} className="empty-state-icon" />
          <h3>No sub-admins yet</h3>
          <p>Create your first sub-administrator account to delegate system access.</p>
          <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
            <Plus size={15} /> Create Sub-Admin
          </button>
        </div>
      ) : (
        <div className="card">
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Sub-Admin</th>
                  <th>Permissions</th>
                  <th>Status</th>
                  <th>Created By</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {subAdmins.map(sa => (
                  <tr key={sa._id}>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="avatar avatar-sm">{sa.name?.[0]}</div>
                        <div>
                          <div className="font-medium">{sa.name}</div>
                          <div className="text-muted" style={{ fontSize: 11 }}>{sa.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="flex flex-wrap gap-1">
                        {sa.permissions.length === 0
                          ? <span className="text-muted text-sm">No permissions</span>
                          : sa.permissions.map(p => (
                            <span key={p} className="badge badge-primary" style={{ fontSize: 10 }}>
                              {ALL_PERMISSIONS.find(x => x.key === p)?.label || p}
                            </span>
                          ))
                        }
                      </div>
                    </td>
                    <td>
                      {sa.isRestricted
                        ? <span className="badge badge-danger flex items-center gap-1"><UserX size={10} /> Deactivated</span>
                        : <span className="badge badge-success flex items-center gap-1"><UserCheck size={10} /> Active</span>
                      }
                    </td>
                    <td style={{ fontSize: 12 }} className="text-secondary">
                      {sa.createdByAdmin?.name || 'System'}
                    </td>
                    <td>
                      <div className="flex gap-2">
                        <button className="btn btn-ghost btn-icon" title="Edit Permissions"
                          onClick={() => setEditing(sa)}>
                          <Edit3 size={14} />
                        </button>
                        {sa.isRestricted
                          ? <button className="btn btn-ghost btn-icon" title="Reactivate"
                              onClick={() => handleReactivate(sa._id)} style={{ color: 'var(--success-400, #10b981)' }}>
                              <UserCheck size={14} />
                            </button>
                          : <button className="btn btn-ghost btn-icon" title="Deactivate"
                              onClick={() => handleDeactivate(sa._id)} style={{ color: 'var(--danger-400, #ef4444)' }}>
                              <UserX size={14} />
                            </button>
                        }
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showCreate && (
        <CreateSubAdminModal
          onClose={() => setShowCreate(false)}
          onSuccess={sa => { setSubAdmins(p => [sa, ...p]); setShowCreate(false); setSuccess('Sub-admin created successfully.'); }}
        />
      )}

      {editing && (
        <EditPermissionsModal
          subAdmin={editing}
          onClose={() => setEditing(null)}
          onSuccess={updated => {
            setSubAdmins(s => s.map(a => a._id === updated._id ? updated : a));
            setEditing(null);
            setSuccess('Permissions updated.');
          }}
        />
      )}
    </div>
  );
}

// ─── Create Sub-Admin Modal ────────────────────────────────────────────────────
function CreateSubAdminModal({ onClose, onSuccess }) {
  const [form, setForm]       = useState({ name: '', email: '', password: '' });
  const [perms, setPerms]     = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  const togglePerm = (key) => setPerms(p => p.includes(key) ? p.filter(k => k !== key) : [...p, key]);

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const { data } = await adminAPI.createSubAdmin({ ...form, permissions: perms });
      onSuccess(data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create sub-admin.');
    } finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 560 }}>
        <div className="modal-header">
          <h2 className="modal-title">Create Sub-Admin</h2>
          <button className="btn-icon btn-ghost" onClick={onClose}><X size={18} /></button>
        </div>

        {error && <div className="alert alert-danger mb-4"><AlertCircle size={15} />{error}</div>}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 'var(--space-4)' }}>
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input className="form-input" value={form.name} required
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Email Address *</label>
              <input className="form-input" type="email" value={form.email} required
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Temporary Password * <span className="text-muted text-xs">(min 8 chars)</span></label>
            <input className="form-input" type="password" value={form.password} required minLength={8}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
          </div>

          <div>
            <label className="form-label mb-3">Permissions</label>
            <div className="flex flex-col gap-2">
              {ALL_PERMISSIONS.map(({ key, label, desc }) => (
                <label key={key} className="flex items-start gap-3 p-3 rounded cursor-pointer"
                  style={{ background: perms.includes(key) ? 'rgba(99,102,241,0.08)' : 'var(--bg-elevated)', border: `1px solid ${perms.includes(key) ? 'rgba(99,102,241,0.3)' : 'var(--border-color)'}`, borderRadius: 10, transition: 'all 0.15s' }}>
                  <input type="checkbox" checked={perms.includes(key)} onChange={() => togglePerm(key)}
                    style={{ marginTop: 2, accentColor: 'var(--primary-500)' }} />
                  <div>
                    <div className="font-medium text-sm">{label}</div>
                    <div className="text-muted" style={{ fontSize: 11 }}>{desc}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div className="flex gap-3 justify-end mt-2">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <><span className="spinner spinner-sm" /> Creating…</> : <><Shield size={14} /> Create Sub-Admin</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Edit Permissions Modal ───────────────────────────────────────────────────
function EditPermissionsModal({ subAdmin, onClose, onSuccess }) {
  const [perms, setPerms]     = useState(subAdmin.permissions || []);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  const togglePerm = (key) => setPerms(p => p.includes(key) ? p.filter(k => k !== key) : [...p, key]);

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const { data } = await adminAPI.updateSubAdminPermissions(subAdmin._id, { permissions: perms });
      onSuccess(data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update permissions.');
    } finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 500 }}>
        <div className="modal-header">
          <h2 className="modal-title">Edit Permissions — {subAdmin.name}</h2>
          <button className="btn-icon btn-ghost" onClick={onClose}><X size={18} /></button>
        </div>

        {error && <div className="alert alert-danger mb-4"><AlertCircle size={15} />{error}</div>}

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          {ALL_PERMISSIONS.map(({ key, label, desc }) => (
            <label key={key} className="flex items-start gap-3 p-3 rounded cursor-pointer"
              style={{ background: perms.includes(key) ? 'rgba(99,102,241,0.08)' : 'var(--bg-elevated)', border: `1px solid ${perms.includes(key) ? 'rgba(99,102,241,0.3)' : 'var(--border-color)'}`, borderRadius: 10, transition: 'all 0.15s' }}>
              <input type="checkbox" checked={perms.includes(key)} onChange={() => togglePerm(key)}
                style={{ marginTop: 2, accentColor: 'var(--primary-500)' }} />
              <div>
                <div className="font-medium text-sm">{label}</div>
                <div className="text-muted" style={{ fontSize: 11 }}>{desc}</div>
              </div>
            </label>
          ))}

          <div className="flex gap-3 justify-end mt-2">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <><span className="spinner spinner-sm" /> Saving…</> : <><CheckCircle size={14} /> Save Permissions</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
