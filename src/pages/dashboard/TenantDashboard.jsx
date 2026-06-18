import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { leasesAPI, paymentsAPI, maintenanceAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Home, CreditCard, Wrench, FileText, Calendar, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import './Dashboard.css';

const STATUS_ICON = {
  Success:    <CheckCircle size={14} color="var(--success-400)" />,
  Pending:    <Clock       size={14} color="var(--warning-400)" />,
  Failed:     <AlertCircle size={14} color="var(--danger-400)"  />,
};

export default function TenantDashboard() {
  const { user } = useAuth();
  const [lease, setLease]         = useState(null);
  const [payments, setPayments]   = useState([]);
  const [tickets, setTickets]     = useState([]);
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    Promise.all([
      leasesAPI.getAll({ limit: 1 }),
      paymentsAPI.getHistory({ limit: 5 }),
      maintenanceAPI.getAll({ limit: 3 }),
    ])
      .then(([l, p, m]) => {
        setLease(l.data.data?.[0] ?? null);
        setPayments(p.data.data ?? []);
        setTickets(m.data.data ?? []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="loading-page" style={{ minHeight: '60vh' }}>
      <div className="spinner" /><span className="text-secondary">Loading your dashboard…</span>
    </div>
  );

  const daysLeft = lease ? Math.max(0, Math.ceil(
    (new Date(lease.endDate) - Date.now()) / (1000 * 60 * 60 * 24)
  )) : null;

  return (
    <div className="slide-up">
      <div className="page-header">
        <h1 className="page-title font-display">My Dashboard</h1>
        <p className="page-subtitle">Welcome back, {user?.name?.split(' ')[0]}!</p>
      </div>

      {/* Lease card */}
      {lease ? (
        <div className="dashboard-lease-banner">
          <div className="dashboard-lease-banner__icon"><Home size={28} /></div>
          <div className="flex flex-col flex-1">
            <div className="font-semibold text-xl">{lease.property?.title ?? 'Your Property'}</div>
            <div className="text-secondary text-sm mt-1">
              {lease.property?.address}, {lease.property?.city}
            </div>
            <div className="flex gap-4 mt-3 flex-wrap">
              <span className="text-sm"><strong>XAF {lease.monthlyRent?.toLocaleString()}</strong>/month</span>
              <span className="text-sm text-secondary">·</span>
              <span className="text-sm"><Calendar size={12} style={{display:'inline',marginRight:4}} />
                Expires: {new Date(lease.endDate).toLocaleDateString('en-GB', { day:'numeric', month:'short', year:'numeric' })}
              </span>
              {daysLeft !== null && (
                <span className={`badge ${daysLeft < 30 ? 'badge-warning' : 'badge-success'}`}>
                  {daysLeft} days left
                </span>
              )}
            </div>
          </div>
          <Link to="/my-lease" className="btn btn-secondary btn-sm">View Lease</Link>
        </div>
      ) : (
        <div className="alert alert-info mb-6 flex gap-2 items-center">
          <FileText size={16} />
          <span>You don't have an active lease yet. <Link to="/properties" style={{textDecoration: 'underline', fontWeight: 600}}>Browse available properties</Link> or contact your landlord to get started.</span>
        </div>
      )}

      <div className="responsive-grid-2col">
        {/* Payment history */}
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <div className="font-semibold text-lg">Recent Payments</div>
            <Link to="/payments" className="btn btn-ghost btn-sm">View all</Link>
          </div>
          {payments.length === 0 ? (
            <div className="empty-state" style={{ padding: 'var(--space-6)' }}>
              <CreditCard size={28} className="empty-state-icon" />
              <p className="text-secondary text-sm">No payment history yet.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {payments.map(p => (
                <div className="dashboard-payment-row" key={p._id}>
                  <div className="flex items-center gap-2">
                    {STATUS_ICON[p.status] ?? STATUS_ICON.Pending}
                    <div>
                      <div className="font-medium text-sm">
                        {new Date(p.createdAt).toLocaleDateString('en-GB', { month:'short', year:'numeric' })}
                      </div>
                      <div className="text-muted" style={{ fontSize: '11px' }}>
                        {p.transactionId ?? 'Pending confirmation'}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-sm">XAF {p.amount?.toLocaleString()}</div>
                    <span className={`badge badge-${p.status === 'Success' ? 'success' : p.status === 'Failed' ? 'danger' : 'warning'}`} style={{ fontSize: '10px' }}>
                      {p.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Maintenance tickets */}
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <div className="font-semibold text-lg">Maintenance Tickets</div>
            <Link to="/maintenance" className="btn btn-ghost btn-sm">View all</Link>
          </div>
          {tickets.length === 0 ? (
            <div className="empty-state" style={{ padding: 'var(--space-6)' }}>
              <Wrench size={28} className="empty-state-icon" />
              <p className="text-secondary text-sm">No maintenance requests submitted.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {tickets.map(t => (
                <Link to={`/maintenance/${t._id}`} className="dashboard-ticket-row" key={t._id}>
                  <div>
                    <div className="font-medium text-sm truncate">{t.issueType}</div>
                    <div className="text-secondary" style={{ fontSize: '12px' }}>{t.description?.slice(0, 60)}…</div>
                  </div>
                  <span className={`badge ${
                    t.status === 'Completed'  ? 'badge-success' :
                    t.status === 'In Progress'? 'badge-primary' : 'badge-warning'
                  }`}>{t.status}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
