import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { propertiesAPI, leasesAPI, paymentsAPI, maintenanceAPI, getFileUrl } from '../../services/api';
import {
  Building2, FileText, CreditCard, Wrench,
  Plus, TrendingUp, Users, Home, ShieldCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import './Dashboard.css';

export default function OwnerDashboard() {
  const { user } = useAuth();
  const [data, setData]     = useState({ properties: [], leases: [], payments: [], maintenance: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      propertiesAPI.getAll({ limit: 3 }),
      leasesAPI.getAll({ limit: 5 }),
      paymentsAPI.getHistory({ limit: 5 }),
      maintenanceAPI.getAll({ limit: 3 }),
    ])
      .then(([p, l, pay, m]) => setData({
        properties:  p.data.data,
        leases:      l.data.data,
        payments:    pay.data.data,
        maintenance: m.data.data,
      }))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="loading-page" style={{ minHeight: '60vh' }}>
      <div className="spinner" /><span className="text-secondary">Loading dashboard…</span>
    </div>
  );

  const occupied = data.properties.filter(p => p.status === 'Occupied').length;
  const vacant   = data.properties.filter(p => p.status === 'Vacant').length;
  const activeLeases = data.leases.filter(l => l.status === 'Accepted').length;
  const totalRevenue = data.payments
    .filter(p => p.status === 'Success')
    .reduce((sum, p) => sum + p.amount, 0);
  const pendingTickets = data.maintenance.filter(m => m.status === 'Pending').length;

  const stats = [
    { label: 'Total Properties', value: data.properties.length, icon: Building2, color: '#3570f8', bg: 'rgba(53,112,248,0.12)' },
    { label: 'Active Leases',    value: activeLeases,           icon: FileText,   color: '#8b5cf6', bg: 'rgba(139,92,246,0.12)' },
    { label: 'Collected Rent',   value: `XAF ${totalRevenue.toLocaleString()}`, icon: CreditCard, color: '#10b981', bg: 'rgba(16,185,129,0.12)' },
    { label: 'Open Tickets',     value: pendingTickets,         icon: Wrench,     color: '#f59e0b', bg: 'rgba(245,158,11,0.12)' },
  ];

  return (
    <div className="slide-up">
      <div className="page-header">
        <div className="flex justify-between items-center flex-wrap gap-3">
          <div>
            <h1 className="page-title font-display">Owner Dashboard</h1>
            <p className="page-subtitle">Manage your properties and tenants</p>
          </div>
          {user?.isVerified && (
            <Link to="/properties" className="btn btn-primary">
              <Plus size={16} /> Add Property
            </Link>
          )}
        </div>
      </div>

      {/* Verification Warning */}
      {!user?.isVerified && (
        <div className="alert alert-warning mb-8" style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)' }}>
          <ShieldCheck size={20} color="var(--warning-400)" />
          <div className="flex-1">
            <div className="font-semibold" style={{ color: 'var(--warning-400)' }}>Account Verification Required</div>
            <p className="text-secondary text-sm mt-1">
              You haven't completed your landlord verification yet. You need to be verified to add properties and generate leases.
            </p>
          </div>
          <Link to="/verification" className="btn btn-secondary btn-sm">Get Verified →</Link>
        </div>
      )}

      {/* Stats */}
      <div className="responsive-grid-stats mb-8">
        {stats.map(({ label, value, icon: Icon, color, bg }) => (
          <div className="stat-card" key={label}>
            <div className="stat-icon" style={{ background: bg }}>
              <Icon size={22} color={color} />
            </div>
            <div className="stat-body">
              <div className="stat-value" style={{ color }}>{value}</div>
              <div className="stat-label">{label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="responsive-grid-2col">
        {/* Recent Properties */}
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <div className="font-semibold text-lg">Recent Properties</div>
            <Link to="/properties" className="btn btn-ghost btn-sm">View all</Link>
          </div>
          {data.properties.length === 0 ? (
            <div className="empty-state" style={{ padding: 'var(--space-8)' }}>
              <Building2 size={32} className="empty-state-icon" />
              <p className="text-secondary text-sm">No properties yet. Add your first one!</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {data.properties.slice(0, 3).map(p => (
                <Link to={`/properties/${p._id}`} key={p._id} className="dashboard-prop-row">
                  <div className="dashboard-prop-img">
                    {p.images?.[0]
                      ? <img src={getFileUrl(p.images[0])} alt={p.title} />
                      : <Home size={18} color="var(--text-muted)" />
                    }
                  </div>
                  <div className="flex flex-col flex-1 min-width:0">
                    <span className="font-medium text-base truncate">{p.title}</span>
                    <span className="text-secondary text-sm">{p.city} · XAF {p.monthlyRent?.toLocaleString()}/mo</span>
                  </div>
                  <span className={`badge ${p.status === 'Occupied' ? 'badge-success' : 'badge-warning'}`}>
                    {p.status}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Recent Leases */}
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <div className="font-semibold text-lg">Recent Leases</div>
            <Link to="/leases" className="btn btn-ghost btn-sm">View all</Link>
          </div>
          {data.leases.length === 0 ? (
            <div className="empty-state" style={{ padding: 'var(--space-8)' }}>
              <FileText size={32} className="empty-state-icon" />
              <p className="text-secondary text-sm">No leases generated yet.</p>
            </div>
          ) : (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Tenant</th>
                    <th>Rent</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.leases.slice(0, 4).map(l => (
                    <tr key={l._id}>
                      <td>{l.tenant?.name ?? '—'}</td>
                      <td>XAF {l.monthlyRent?.toLocaleString()}</td>
                      <td>
                        <span className={`badge ${
                          l.status === 'Accepted' ? 'badge-success' :
                          l.status === 'Pending'  ? 'badge-warning' : 'badge-muted'
                        }`}>{l.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
