import { useEffect, useState } from 'react';
import { adminAPI } from '../../services/api';
import { Users, UserX, UserCheck, Shield, Mail, Calendar, Search, Filter, X, AlertCircle } from 'lucide-react';

export default function AdminUsersPage() {
  const [users, setUsers]     = useState([]);
  const [total, setTotal]     = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [page, setPage]       = useState(1);
  const LIMIT = 15;

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = { page, limit: LIMIT, search: search || undefined, role: filterRole || undefined };
      const { data } = await adminAPI.getUsers(params);
      setUsers(data.data);
      setTotal(data.total);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchUsers(); }, [page, filterRole]);

  const handleSearch = e => { e.preventDefault(); setPage(1); fetchUsers(); };

  const handleToggleStatus = async (user) => {
    const willRestrict = !user.isRestricted;
    const action = willRestrict ? 'restrict' : 'unrestrict';
    if (!window.confirm(`Are you sure you want to ${action} ${user.name}?`)) return;

    try {
      await adminAPI.updateUserStatus(user._id, { restrict: willRestrict });
      setUsers(us => us.map(u => u._id === user._id ? { ...u, isRestricted: willRestrict } : u));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update user status.');
    }
  };

  const pages = Math.ceil(total / LIMIT);

  return (
    <div className="slide-up">
      <div className="page-header">
        <h1 className="page-title font-display">User Management</h1>
        <p className="page-subtitle">Monitor and manage all registered accounts ({total})</p>
      </div>

      <div className="props-toolbar">
        <form onSubmit={handleSearch} className="props-search">
          <Search size={15} className="input-icon" />
          <input className="form-input" placeholder="Search by name or email…"
            value={search} onChange={e => setSearch(e.target.value)} />
          <button type="submit" className="btn btn-primary btn-sm">Search</button>
        </form>
        <div className="props-filters">
          <select className="form-select" value={filterRole}
            onChange={e => setFilterRole(e.target.value)}>
            <option value="">All Roles</option>
            <option value="Tenant">Tenants</option>
            <option value="Owner">Owners</option>
            <option value="Admin">Admins</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="loading-page" style={{ minHeight: '40vh' }}><div className="spinner" /></div>
      ) : (
        <div className="card">
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Verification</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u._id} style={{ opacity: u.isRestricted ? 0.6 : 1 }}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="avatar avatar-sm">{u.name?.[0]}</div>
                        <div>
                          <div className="font-medium" style={{ color: 'var(--text-primary)' }}>{u.name}</div>
                          <div className="text-muted" style={{ fontSize: 11 }}>{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${u.role === 'Admin' ? 'badge-primary' : u.role === 'Owner' ? 'badge-secondary' : 'badge-muted'}`}>
                        {u.role}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${u.isRestricted ? 'badge-danger' : 'badge-success'}`}>
                        {u.isRestricted ? 'Restricted' : 'Active'}
                      </span>
                    </td>
                    <td>
                      {u.role === 'Owner' && (
                        <span className={`badge ${u.isVerified ? 'badge-success' : 'badge-warning'}`}>
                          {u.isVerified ? 'Verified' : 'Unverified'}
                        </span>
                      )}
                      {u.role !== 'Owner' && <span className="text-muted">—</span>}
                    </td>
                    <td style={{ fontSize: 12 }}>
                      {new Date(u.createdAt).toLocaleDateString('en-GB', { day:'numeric', month:'short', year:'numeric' })}
                    </td>
                    <td>
                      <button
                        className={`btn btn-xs ${u.isRestricted ? 'btn-success' : 'btn-danger'}`}
                        onClick={() => handleToggleStatus(u)}
                      >
                        {u.isRestricted ? <UserCheck size={13} /> : <UserX size={13} />}
                        <span style={{ marginLeft: 4 }}>{u.isRestricted ? 'Unrestrict' : 'Restrict'}</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pagination */}
      {pages > 1 && (
        <div className="flex justify-center gap-2 mt-8">
          {[...Array(pages)].map((_, i) => (
            <button key={i}
              className={`btn btn-sm ${page === i + 1 ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setPage(i + 1)}>
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
