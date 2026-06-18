import { useEffect, useState } from 'react';
import { paymentsAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { CreditCard, CheckCircle, Clock, XCircle } from 'lucide-react';

const STATUS_BADGE = { Success: 'badge-success', Pending: 'badge-warning', Failed: 'badge-danger' };
const STATUS_ICON  = { Success: <CheckCircle size={14} />, Pending: <Clock size={14} />, Failed: <XCircle size={14} /> };

export default function PaymentsPage() {
  const { isAdmin, isTenant } = useAuth();
  const [payments, setPayments] = useState([]);
  const [total, setTotal]       = useState(0);
  const [loading, setLoading]   = useState(true);
  const [filter, setFilter]     = useState('');

  useEffect(() => {
    setLoading(true);
    const params = filter ? { status: filter } : {};
    paymentsAPI.getHistory(params)
      .then(({ data }) => { setPayments(data.data); setTotal(data.total); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [filter]);

  const totalSuccess = payments.filter(p => p.status === 'Success').reduce((s, p) => s + p.amount, 0);

  return (
    <div className="slide-up">
      <div className="page-header">
        <h1 className="page-title font-display">Payments</h1>
        <p className="page-subtitle">{total} transaction{total !== 1 ? 's' : ''} total</p>
      </div>

      {/* Summary */}
      <div className="responsive-grid-3col mb-8">
        {[
          { label: 'Total Collected', value: `XAF ${totalSuccess.toLocaleString()}`, color: '#10b981', bg: 'rgba(16,185,129,0.12)', icon: <CheckCircle size={22} color="#10b981" /> },
          { label: 'Total Transactions', value: total, color: '#3570f8', bg: 'rgba(53,112,248,0.12)', icon: <CreditCard size={22} color="#3570f8" /> },
          { label: 'Pending', value: payments.filter(p => p.status === 'Pending').length, color: '#f59e0b', bg: 'rgba(245,158,11,0.12)', icon: <Clock size={22} color="#f59e0b" /> },
        ].map(({ label, value, color, bg, icon }) => (
          <div className="stat-card" key={label}>
            <div className="stat-icon" style={{ background: bg }}>{icon}</div>
            <div className="stat-body">
              <div className="stat-value" style={{ color }}>{value}</div>
              <div className="stat-label">{label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="flex gap-2 mb-6">
        {['', 'Success', 'Pending', 'Failed'].map(s => (
          <button key={s} className={`btn btn-sm ${filter === s ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setFilter(s)}>
            {s || 'All'}
          </button>
        ))}
      </div>

      {/* Table */}
      {loading ? (
        <div className="loading-page" style={{ minHeight: '40vh' }}><div className="spinner" /></div>
      ) : payments.length === 0 ? (
        <div className="empty-state">
          <CreditCard size={48} className="empty-state-icon" />
          <h3>No payments found</h3>
          <p>Payment records will appear here once rent is processed.</p>
        </div>
      ) : (
        <div className="card">
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Status</th>
                  <th>Tenant</th>
                  {!isTenant && <th>Property</th>}
                  <th>Amount</th>
                  <th>Period</th>
                  <th>Transaction ID</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {payments.map(p => (
                  <tr key={p._id}>
                    <td>
                      <span className={`badge ${STATUS_BADGE[p.status] ?? 'badge-muted'} flex items-center gap-1`} style={{ display: 'inline-flex' }}>
                        {STATUS_ICON[p.status]} {p.status}
                      </span>
                    </td>
                    <td>{p.tenant?.name ?? '—'}</td>
                    {!isTenant && <td>{p.lease?.property?.title ?? '—'}</td>}
                    <td className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                      XAF {p.amount?.toLocaleString()}
                    </td>
                    <td style={{ fontSize: 12 }}>
                      {new Date(0, (p.month ?? 1) - 1).toLocaleString('default', { month: 'short' })} {p.year}
                    </td>
                    <td style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                      {p.campayTransactionId ?? p.transactionId ?? '—'}
                    </td>
                    <td style={{ fontSize: 12 }}>
                      {new Date(p.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
