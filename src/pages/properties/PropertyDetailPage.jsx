import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { propertiesAPI, leasesAPI, getFileUrl } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  ArrowLeft, MapPin, Bed, Bath, Building2, Home,
  FileText, User, Calendar, DollarSign, X, AlertCircle
} from 'lucide-react';

export default function PropertyDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const [property, setProperty] = useState(null);
  const [loading, setLoading]   = useState(true);
  const [showLeaseModal, setShowLeaseModal] = useState(false);
  const [imgIdx, setImgIdx]     = useState(0);

  useEffect(() => {
    propertiesAPI.getOne(id)
      .then(({ data }) => setProperty(data.data))
      .catch(() => navigate('/properties'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="loading-page" style={{ minHeight: '60vh' }}>
      <div className="spinner" /><span className="text-secondary">Loading…</span>
    </div>
  );
  if (!property) return null;

  const { title, description, address, city, country, propertyType, monthlyRent,
    currency, bedrooms, bathrooms, status, images, owner, activeLease, amenities } = property;

  return (
    <div className="slide-up">
      <button className="btn btn-ghost btn-sm mb-6" onClick={() => navigate('/properties')}>
        <ArrowLeft size={15} /> Back to Properties
      </button>

      <div className="grid grid-cols-2 gap-8" style={{ gridTemplateColumns: '1fr 380px' }}>
        {/* Left */}
        <div>
          {/* Image gallery */}
          <div className="prop-detail-gallery">
            <div className="prop-detail-main-img">
              {images?.length > 0
                ? <img src={getFileUrl(images[imgIdx])} alt={title} />
                : <div className="prop-card__img-placeholder" style={{ height: '100%' }}><Home size={48} /></div>
              }
              <span className={`badge prop-card__status-badge ${status === 'Occupied' ? 'badge-success' : 'badge-warning'}`}>
                {status}
              </span>
            </div>
            {images?.length > 1 && (
              <div className="prop-detail-thumbs">
                {images.map((img, i) => (
                  <img key={i} src={getFileUrl(img)} alt={`img-${i}`}
                    className={`prop-detail-thumb ${i === imgIdx ? 'prop-detail-thumb--active' : ''}`}
                    onClick={() => setImgIdx(i)} />
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="card mt-6">
            <h1 className="page-title font-display mb-2">{title}</h1>
            <div className="flex items-center gap-2 text-secondary mb-4">
              <MapPin size={14} /> {address}, {city}, {country}
            </div>
            <div className="flex gap-4 flex-wrap mb-4">
              <span className="badge badge-muted">{propertyType}</span>
              <span className="flex items-center gap-1 text-secondary text-sm"><Bed size={13} /> {bedrooms} Bedrooms</span>
              <span className="flex items-center gap-1 text-secondary text-sm"><Bath size={13} /> {bathrooms} Bathrooms</span>
            </div>
            {description && <p className="text-secondary" style={{ lineHeight: 1.8 }}>{description}</p>}

            {amenities?.length > 0 && (
              <div className="mt-4">
                <div className="font-semibold mb-2">Amenities</div>
                <div className="flex flex-wrap gap-2">
                  {amenities.map(a => <span key={a} className="badge badge-primary">{a}</span>)}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right sidebar */}
        <div className="flex flex-col gap-4">
          {/* Rent */}
          <div className="card">
            <div className="text-secondary text-sm mb-1">Monthly Rent</div>
            <div className="text-4xl font-bold text-brand font-display">
              {currency} {monthlyRent?.toLocaleString()}
            </div>
            {user?.role === 'Owner' && status === 'Vacant' && (
              <button className="btn btn-primary btn-full mt-4" onClick={() => setShowLeaseModal(true)}>
                <FileText size={15} /> Generate Lease
              </button>
            )}
            {user?.role === 'Tenant' && status === 'Vacant' && (
              <div className="mt-4 p-4 rounded text-center" style={{ background: 'var(--bg-elevated)', border: '1px dashed var(--border-color)' }}>
                <p className="text-secondary text-sm mb-2">Interested in this property?</p>
                <div className="text-muted" style={{ fontSize: '11px', lineHeight: '1.4' }}>
                  Contact the landlord below to request a lease agreement. Once generated, you can accept and pay rent directly from your dashboard.
                </div>
              </div>
            )}
          </div>

          {/* Owner */}
          {owner && (
            <div className="card">
              <div className="text-secondary text-sm mb-3">Property Owner</div>
              <div className="flex items-center gap-3 mb-4">
                <div className="avatar avatar-md">{owner.name?.[0]?.toUpperCase()}</div>
                <div>
                  <div className="font-semibold">{owner.name}</div>
                  <div className="text-secondary text-sm">{owner.email}</div>
                  {owner.phone && <div className="text-secondary text-sm mt-0.5">{owner.phone}</div>}
                </div>
              </div>
              <div className="flex gap-2">
                <Link to={`/properties/${id}/contact`} className="btn btn-secondary btn-sm flex-1 text-center justify-center" style={{ display: 'inline-flex', alignItems: 'center' }}>
                  Email Owner
                </Link>
                {owner.phone && (
                  <a href={`tel:${owner.phone}`} className="btn btn-primary btn-sm flex-1 text-center justify-center" style={{ display: 'inline-flex', alignItems: 'center' }}>
                    Call Owner
                  </a>
                )}
              </div>
            </div>
          )}

          {/* Active lease */}
          {activeLease && (
            <div className="card" style={{ borderColor: 'rgba(53,112,248,0.3)' }}>
              <div className="text-secondary text-sm mb-3">Active Lease</div>
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <User size={14} color="var(--primary-400)" />
                  <span className="text-sm">{activeLease.tenant?.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar size={14} color="var(--primary-400)" />
                  <span className="text-sm">
                    {new Date(activeLease.startDate).toLocaleDateString()} →{' '}
                    {new Date(activeLease.endDate).toLocaleDateString()}
                  </span>
                </div>
                <Link to="/leases" className="btn btn-secondary btn-sm mt-2">View Lease</Link>
              </div>
            </div>
          )}
        </div>
      </div>

      {showLeaseModal && (
        <GenerateLeaseModal
          propertyId={id}
          onClose={() => setShowLeaseModal(false)}
          onCreated={() => { setShowLeaseModal(false); navigate('/leases'); }}
        />
      )}
    </div>
  );
}

function GenerateLeaseModal({ propertyId, onClose, onCreated }) {
  const [form, setForm] = useState({
    tenantEmail: '', startDate: '', endDate: '', monthlyRent: '', deposit: '', specialClauses: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  const handleSubmit = async e => {
    e.preventDefault();
    if (!form.tenantEmail || !form.startDate || !form.endDate || !form.monthlyRent) {
      setError('Please fill all required fields.'); return;
    }
    setLoading(true); setError('');
    try {
      await leasesAPI.generate({ propertyId, ...form });
      onCreated();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate lease.');
    } finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">Generate Lease Agreement</h2>
          <button className="btn-icon btn-ghost" onClick={onClose}><X size={18} /></button>
        </div>
        {error && <div className="alert alert-danger mb-4"><AlertCircle size={15} />{error}</div>}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="form-group">
            <label className="form-label">Tenant Email *</label>
            <input className="form-input" type="email" placeholder="tenant@example.com"
              value={form.tenantEmail} onChange={e => setForm(f => ({ ...f, tenantEmail: e.target.value }))} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="form-group">
              <label className="form-label">Start Date *</label>
              <input className="form-input" type="date" value={form.startDate}
                onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">End Date *</label>
              <input className="form-input" type="date" value={form.endDate}
                onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Monthly Rent (XAF) *</label>
              <input className="form-input" type="number" placeholder="150000"
                value={form.monthlyRent} onChange={e => setForm(f => ({ ...f, monthlyRent: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Deposit (XAF)</label>
              <input className="form-input" type="number" placeholder="50000"
                value={form.deposit} onChange={e => setForm(f => ({ ...f, deposit: e.target.value }))} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Special Clauses</label>
            <textarea className="form-textarea" placeholder="Any additional terms…"
              value={form.specialClauses} onChange={e => setForm(f => ({ ...f, specialClauses: e.target.value }))} />
          </div>
          <div className="flex gap-3 justify-end">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <><span className="spinner spinner-sm" /> Generating…</> : 'Generate Lease'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
