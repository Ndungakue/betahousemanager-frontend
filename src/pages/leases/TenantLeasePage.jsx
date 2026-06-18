import { useEffect, useState } from 'react';
import { leasesAPI, paymentsAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Home, Calendar, CheckCircle, Clock, XCircle, CreditCard, X, AlertCircle, Bell } from 'lucide-react';

export default function TenantLeasePage() {
  const { user } = useAuth();
  const [lease, setLease]       = useState(null);
  const [allLeases, setAllLeases] = useState([]);
  const [calendar, setCalendar] = useState(null);
  const [loading, setLoading]   = useState(true);
  const [payModal, setPayModal] = useState(false);

  useEffect(() => {
    // Fetch all tenant leases so we can:
    //  1. Show a Pending lease (needs accept/reject action) or an Accepted lease
    //  2. Distinguish "never had a lease" vs "previous lease was rejected/terminated"
    leasesAPI.getAll({ limit: 20 })
      .then(async ({ data }) => {
        const leases = data.data ?? [];
        setAllLeases(leases);
        // Prefer Accepted first, then Pending (tenant must act)
        const active =
          leases.find(l => l.status === 'Accepted') ||
          leases.find(l => l.status === 'Pending') ||
          null;
        setLease(active);
        if (active?.status === 'Accepted') {
          // Only load payment calendar for fully accepted leases
          const cal = await paymentsAPI.getCalendar(active._id);
          setCalendar(cal.data.calendar);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  // Check whether a prior lease was rejected/terminated (to show a better empty message)
  const hadPriorLease = allLeases.some(l => l.status === 'Rejected' || l.status === 'Terminated');

  const handleAccept = async () => {
    try {
      const { data } = await leasesAPI.updateStatus(lease._id, { action: 'accept' });
      const accepted = data.data;
      setLease(accepted);
      // Fetch payment calendar immediately after accepting
      try {
        const cal = await paymentsAPI.getCalendar(accepted._id);
        setCalendar(cal.data.calendar);
      } catch { /* calendar may be empty, that's fine */ }
    } catch (err) { alert(err.response?.data?.message || 'Failed to accept lease.'); }
  };

  const handleReject = async () => {
    const reason = window.prompt('Reason for rejection (optional):');
    if (reason === null) return; // user cancelled prompt
    try {
      await leasesAPI.updateStatus(lease._id, { action: 'reject', reason });
      // Clear the active lease so the page shows the empty-state
      setLease(null);
    } catch (err) { alert(err.response?.data?.message || 'Failed to reject lease.'); }
  };

  if (loading) return <div className="loading-page" style={{ minHeight: '60vh' }}><div className="spinner" /></div>;

  if (!lease) return (
    <div className="empty-state" style={{ minHeight: '60vh' }}>
      <Home size={48} className="empty-state-icon" />
      <h3>No Active Lease</h3>
      {hadPriorLease
        ? <p>Your previous lease was rejected or terminated. Contact your landlord to issue a new lease agreement.</p>
        : <p>You don't have a lease yet. Your landlord will send you one — it will appear here once they create it.</p>
      }
    </div>
  );

  const daysLeft = Math.max(0, Math.ceil((new Date(lease.endDate) - Date.now()) / 86400000));

  return (
    <div className="slide-up">
      <div className="page-header">
        <h1 className="page-title font-display">My Lease</h1>
        <p className="page-subtitle">
          {lease.status === 'Pending'
            ? 'Review and respond to your lease agreement'
            : 'View your lease agreement and payment history'}
        </p>
      </div>

      {/* Action-required banner for pending leases */}
      {lease.status === 'Pending' && (
        <div className="alert alert-warning mb-6 flex gap-3 items-start">
          <Bell size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <div className="font-semibold mb-1">Action Required — Lease Awaiting Your Response</div>
            <div style={{ fontSize: 13 }}>
              Your landlord <strong>{lease.owner?.name}</strong> has sent you a lease agreement for
              &nbsp;<strong>{lease.property?.title}</strong>. Please review the terms below and
              click <strong>Accept Lease</strong> or <strong>Reject</strong>.
            </div>
          </div>
        </div>
      )}


      <div className="grid grid-cols-2 gap-6" style={{ gridTemplateColumns: '1fr 340px' }}>
        {/* Lease details */}
        <div className="flex flex-col gap-4">
          <div className="card" style={{ borderColor: lease.status === 'Accepted' ? 'rgba(16,185,129,0.3)' : 'rgba(245,158,11,0.3)' }}>
            <div className="flex justify-between items-start mb-4">
              <div>
                <div className="font-semibold text-xl">{lease.property?.title}</div>
                <div className="text-secondary text-sm mt-1">{lease.property?.address}, {lease.property?.city}</div>
              </div>
              <span className={`badge ${lease.status === 'Accepted' ? 'badge-success' : lease.status === 'Pending' ? 'badge-warning' : 'badge-muted'}`}>
                {lease.status}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 mt-2">
              {[
                { label: 'Monthly Rent',  value: `XAF ${lease.monthlyRent?.toLocaleString()}` },
                { label: 'Deposit',       value: `XAF ${(lease.deposit ?? 0).toLocaleString()}` },
                { label: 'Start Date',    value: new Date(lease.startDate).toLocaleDateString('en-GB', { day:'numeric', month:'long', year:'numeric' }) },
                { label: 'End Date',      value: new Date(lease.endDate).toLocaleDateString('en-GB', { day:'numeric', month:'long', year:'numeric' }) },
                { label: 'Days Remaining', value: <span className={daysLeft < 30 ? 'text-warning' : 'text-success'}>{daysLeft} days</span> },
                { label: 'Landlord',      value: lease.owner?.name },
              ].map(({ label, value }) => (
                <div key={label}>
                  <div className="text-muted" style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</div>
                  <div className="font-semibold mt-1">{value}</div>
                </div>
              ))}
            </div>

            {lease.specialClauses && (
              <div className="mt-4 p-4 rounded" style={{ background: 'var(--bg-elevated)' }}>
                <div className="text-secondary text-sm font-semibold mb-1">Special Clauses</div>
                <p className="text-secondary text-sm">{lease.specialClauses}</p>
              </div>
            )}

            {/* Pending actions */}
            {lease.status === 'Pending' && (
              <div className="flex gap-3 mt-4">
                <button className="btn btn-success flex-1" onClick={handleAccept}>
                  <CheckCircle size={15} /> Accept Lease
                </button>
                <button className="btn btn-danger flex-1" onClick={handleReject}>
                  <XCircle size={15} /> Reject
                </button>
              </div>
            )}

            {lease.status === 'Accepted' && (
              <button className="btn btn-primary btn-full mt-4" onClick={() => setPayModal(true)}>
                <CreditCard size={15} /> Pay Rent
              </button>
            )}
          </div>
        </div>

        {/* Rent Calendar */}
        <div className="card">
          <div className="font-semibold text-lg mb-4">Rent Calendar</div>
          {calendar ? (
            <div className="flex flex-col gap-2">
              {Object.entries(calendar).map(([month, status]) => (
                <div key={month} className="flex justify-between items-center p-3 rounded" style={{ background: 'var(--bg-elevated)' }}>
                  <span className="text-sm font-medium">{month}</span>
                  <span className={`badge ${status === 'Success' ? 'badge-success' : status === 'Failed' ? 'badge-danger' : 'badge-warning'}`}>
                    {status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state" style={{ padding: 'var(--space-6)' }}>
              <Calendar size={28} className="empty-state-icon" />
              <p className="text-secondary text-sm">No payment history yet.</p>
            </div>
          )}
        </div>
      </div>

      {payModal && (
        <PayRentModal lease={lease} onClose={() => setPayModal(false)} />
      )}
    </div>
  );
}

function PayRentModal({ lease, onClose }) {
  const [form, setForm]       = useState({ month: new Date().getMonth() + 1, year: new Date().getFullYear(), phoneNumber: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async e => {
    e.preventDefault();
    if (!form.phoneNumber) { setError('Phone number is required.'); return; }
    setLoading(true); setError('');
    try {
      const { data } = await paymentsAPI.initiate({ leaseId: lease._id, ...form });
      setSuccess(data.message || 'Payment initiated! Check your phone for the Mobile Money prompt.');
    } catch (err) {
      setError(err.response?.data?.message || 'Payment failed.');
    } finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">Pay Monthly Rent</h2>
          <button className="btn-icon btn-ghost" onClick={onClose}><X size={18} /></button>
        </div>
        {success ? (
          <div className="alert alert-success"><CheckCircle size={15} />{success}</div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {error && <div className="alert alert-danger"><AlertCircle size={15} />{error}</div>}
            <div className="card" style={{ padding: 'var(--space-4)', background: 'var(--bg-elevated)' }}>
              <div className="text-secondary text-sm">Amount Due</div>
              <div className="text-3xl font-bold text-brand mt-1">XAF {lease.monthlyRent?.toLocaleString()}</div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="form-group">
                <label className="form-label">Month</label>
                <select className="form-select" value={form.month} onChange={e => setForm(f => ({ ...f, month: +e.target.value }))}>
                  {Array.from({ length: 12 }, (_, i) => (
                    <option key={i + 1} value={i + 1}>{new Date(0, i).toLocaleString('default', { month: 'long' })}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Year</label>
                <input className="form-input" type="number" value={form.year}
                  onChange={e => setForm(f => ({ ...f, year: +e.target.value }))} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Mobile Money Number *</label>
              <input className="form-input" type="tel" placeholder="237699000000"
                value={form.phoneNumber} onChange={e => setForm(f => ({ ...f, phoneNumber: e.target.value }))} />
            </div>
            <div className="flex gap-3 justify-end">
              <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? <><span className="spinner spinner-sm" /> Processing…</> : 'Initiate Payment'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
