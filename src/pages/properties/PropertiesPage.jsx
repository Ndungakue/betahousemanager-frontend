import { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { propertiesAPI, getFileUrl } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  Plus, Search, Filter, Building2, MapPin, Bed, Bath,
  Home, Trash2, Edit, Eye, X, AlertCircle
} from 'lucide-react';
import './Properties.css';

const PROPERTY_TYPES = ['Apartment','House','Studio','Villa','Commercial','Land'];
const STATUSES       = ['Vacant','Occupied','Under Maintenance'];

export default function PropertiesPage() {
  const { user, isAdmin } = useAuth();
  const [properties, setProperties] = useState([]);
  const [total, setTotal]           = useState(0);
  const [loading, setLoading]       = useState(true);
  const [search, setSearch]         = useState('');
  const [filters, setFilters]       = useState({ city: '', propertyType: '', status: '' });
  const [page, setPage]             = useState(1);
  const [showModal, setShowModal]   = useState(false);
  const [editProperty, setEditProperty] = useState(null);
  const [deleting, setDeleting]     = useState(null);
  const [error, setError]           = useState('');
  const LIMIT = 9;

  const isVerified = user?.isVerified || isAdmin;

  const fetchProperties = async () => {
    setLoading(true);
    try {
      const params = { page, limit: LIMIT, search: search || undefined, ...Object.fromEntries(Object.entries(filters).filter(([,v]) => v)) };
      const { data } = await propertiesAPI.getAll(params);
      setProperties(data.data);
      setTotal(data.total);
    } catch { setError('Failed to load properties.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchProperties(); }, [page, filters]);

  const handleSearch = e => { e.preventDefault(); setPage(1); fetchProperties(); };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this property permanently?')) return;
    setDeleting(id);
    try {
      await propertiesAPI.delete(id);
      setProperties(ps => ps.filter(p => p._id !== id));
      setTotal(t => t - 1);
    } catch (err) {
      alert(err.response?.data?.message || 'Cannot delete property.');
    } finally { setDeleting(null); }
  };

  const pages = Math.ceil(total / LIMIT);

  return (
    <div className="slide-up">
      {/* Header */}
      <div className="page-header flex justify-between items-center flex-wrap gap-4">
        <div>
          <h1 className="page-title font-display">Properties</h1>
          <p className="page-subtitle">{total} {total === 1 ? 'property' : 'properties'} total</p>
        </div>
        {user?.role === 'Owner' && (
          <button className="btn btn-primary" onClick={() => setShowModal(true)} disabled={!isVerified}>
            <Plus size={16} /> Add Property
          </button>
        )}
      </div>

      {/* Search + Filters */}
      <div className="props-toolbar">
        <form onSubmit={handleSearch} className="props-search">
          <Search size={15} className="input-icon" />
          <input className="form-input" placeholder="Search properties…"
            value={search} onChange={e => setSearch(e.target.value)} />
          <button type="submit" className="btn btn-primary btn-sm">Search</button>
        </form>
        <div className="props-filters">
          <select className="form-select" value={filters.propertyType}
            onChange={e => setFilters(f => ({ ...f, propertyType: e.target.value }))}>
            <option value="">All Types</option>
            {PROPERTY_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          <select className="form-select" value={filters.status}
            onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}>
            <option value="">All Statuses</option>
            {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <input className="form-input" placeholder="City…"
            value={filters.city} onChange={e => setFilters(f => ({ ...f, city: e.target.value }))} />
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="props-skeleton-grid">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="prop-card-skeleton">
              <div className="skeleton" style={{ height: 180, borderRadius: 'var(--radius-lg) var(--radius-lg) 0 0' }} />
              <div style={{ padding: 'var(--space-4)' }}>
                <div className="skeleton" style={{ height: 16, width: '70%', marginBottom: 8 }} />
                <div className="skeleton" style={{ height: 12, width: '50%' }} />
              </div>
            </div>
          ))}
        </div>
      ) : properties.length === 0 ? (
        <div className="empty-state">
          <Building2 size={48} className="empty-state-icon" />
          <h3>No properties found</h3>
          <p>Try adjusting your filters or add your first property listing.</p>
          {user?.role === 'Owner' && (
            <button className="btn btn-primary" onClick={() => setShowModal(true)} disabled={!isVerified}>
              <Plus size={16} /> Add Property
            </button>
          )}
        </div>
      ) : (
        <div className="props-grid">
          {properties.map(p => (
            <div className="prop-card" key={p._id}>
              <div className="prop-card__img">
                {p.images?.[0]
                  ? <img src={getFileUrl(p.images[0])} alt={p.title} />
                  : <div className="prop-card__img-placeholder"><Home size={32} /></div>
                }
                <span className={`badge prop-card__status-badge ${p.status === 'Occupied' ? 'badge-success' : p.status === 'Vacant' ? 'badge-warning' : 'badge-muted'}`}>
                  {p.status}
                </span>
              </div>
              <div className="prop-card__body">
                <h3 className="prop-card__title truncate">{p.title}</h3>
                <div className="prop-card__location">
                  <MapPin size={13} /> {p.city}, {p.country}
                </div>
                <div className="prop-card__meta">
                  <span><Bed size={13} /> {p.bedrooms} bed</span>
                  <span><Bath size={13} /> {p.bathrooms} bath</span>
                  <span className="prop-card__type badge badge-muted">{p.propertyType}</span>
                </div>
                <div className="prop-card__footer">
                  <div className="prop-card__rent">
                    <span className="prop-card__rent-value">XAF {p.monthlyRent?.toLocaleString()}</span>
                    <span className="prop-card__rent-label">/month</span>
                  </div>
                  <div className="flex gap-2">
                    <Link to={`/properties/${p._id}`} className="btn btn-ghost btn-icon" title="View">
                      <Eye size={15} />
                    </Link>
                    {user?.role === 'Owner' && (
                      <>
                        <button
                          className="btn btn-ghost btn-icon"
                          title="Edit"
                          onClick={() => setEditProperty(p)}
                        >
                          <Edit size={15} />
                        </button>
                        <button
                          className="btn btn-ghost btn-icon"
                          title="Delete"
                          onClick={() => handleDelete(p._id)}
                          disabled={deleting === p._id}
                        >
                          {deleting === p._id ? <span className="spinner spinner-sm" /> : <Trash2 size={15} />}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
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

      {/* Add Property Modal */}
      {showModal && <AddPropertyModal onClose={() => setShowModal(false)} onCreated={p => {
        setProperties(ps => [p, ...ps]);
        setTotal(t => t + 1);
        setShowModal(false);
      }} />}

      {/* Edit Property Modal */}
      {editProperty && (
        <EditPropertyModal
          property={editProperty}
          onClose={() => setEditProperty(null)}
          onUpdated={updated => {
            setProperties(ps => ps.map(p => p._id === updated._id ? updated : p));
            setEditProperty(null);
          }}
        />
      )}
    </div>
  );
}

// ─── Add Property Modal ───────────────────────────────────────────────────────
function AddPropertyModal({ onClose, onCreated }) {
  const [form, setForm] = useState({
    title: '', description: '', address: '', city: '', country: 'Cameroon',
    propertyType: 'Apartment', monthlyRent: '', currency: 'XAF', bedrooms: 1, bathrooms: 1,
  });
  const [files, setFiles]     = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const fileRef               = useRef();

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    if (!form.title || !form.address || !form.city || !form.monthlyRent) {
      setError('Please fill in all required fields.'); return;
    }
    setLoading(true); setError('');
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      files.forEach(f => fd.append('images', f));
      const { data } = await propertiesAPI.create(fd);
      onCreated(data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create property.');
    } finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 600 }}>
        <div className="modal-header">
          <h2 className="modal-title">Add New Property</h2>
          <button className="btn-icon btn-ghost" onClick={onClose}><X size={18} /></button>
        </div>

        {error && <div className="alert alert-danger mb-4"><AlertCircle size={15} />{error}</div>}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="form-group">
            <label className="form-label">Title *</label>
            <input name="title" className="form-input" placeholder="e.g. Cozy 2BR in Bastos"
              value={form.title} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea name="description" className="form-textarea" placeholder="Describe the property…"
              value={form.description} onChange={handleChange} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="form-group">
              <label className="form-label">Address *</label>
              <input name="address" className="form-input" placeholder="Street address"
                value={form.address} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label className="form-label">City *</label>
              <input name="city" className="form-input" placeholder="Yaoundé"
                value={form.city} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label className="form-label">Type</label>
              <select name="propertyType" className="form-select" value={form.propertyType} onChange={handleChange}>
                {PROPERTY_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Monthly Rent (XAF) *</label>
              <input name="monthlyRent" type="number" className="form-input" placeholder="150000"
                value={form.monthlyRent} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label className="form-label">Bedrooms</label>
              <input name="bedrooms" type="number" min="0" className="form-input"
                value={form.bedrooms} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label className="form-label">Bathrooms</label>
              <input name="bathrooms" type="number" min="0" className="form-input"
                value={form.bathrooms} onChange={handleChange} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Photos (up to 10)</label>
            <input ref={fileRef} type="file" multiple accept="image/*" style={{ display: 'none' }}
              onChange={e => setFiles(Array.from(e.target.files))} />
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => fileRef.current.click()}>
              Upload Images
            </button>
            {files.length > 0 && <span className="text-secondary text-sm mt-1">{files.length} image(s) selected</span>}
          </div>
          <div className="flex gap-3 justify-end mt-2">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <><span className="spinner spinner-sm" /> Creating…</> : 'Create Property'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Edit Property Modal ──────────────────────────────────────────────────────
function EditPropertyModal({ property, onClose, onUpdated }) {
  const [form, setForm] = useState({
    title: property.title || '',
    description: property.description || '',
    address: property.address || '',
    city: property.city || '',
    country: property.country || 'Cameroon',
    propertyType: property.propertyType || 'Apartment',
    monthlyRent: property.monthlyRent || '',
    bedrooms: property.bedrooms || 1,
    bathrooms: property.bathrooms || 1,
  });
  const [files, setFiles]     = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const fileRef               = useRef();

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    if (!form.title || !form.address || !form.city || !form.monthlyRent) {
      setError('Please fill in all required fields.'); return;
    }
    setLoading(true); setError('');
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      files.forEach(f => fd.append('images', f));
      
      const { data } = await propertiesAPI.update(property._id, fd);
      onUpdated(data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update property.');
    } finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 600 }}>
        <div className="modal-header">
          <h2 className="modal-title">Edit Property</h2>
          <button className="btn-icon btn-ghost" onClick={onClose}><X size={18} /></button>
        </div>

        {error && <div className="alert alert-danger mb-4"><AlertCircle size={15} />{error}</div>}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="form-group">
            <label className="form-label">Title *</label>
            <input name="title" className="form-input" placeholder="e.g. Cozy 2BR in Bastos"
              value={form.title} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea name="description" className="form-textarea" placeholder="Describe the property…"
              value={form.description} onChange={handleChange} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="form-group">
              <label className="form-label">Address *</label>
              <input name="address" className="form-input" placeholder="Street address"
                value={form.address} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label className="form-label">City *</label>
              <input name="city" className="form-input" placeholder="Yaoundé"
                value={form.city} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label className="form-label">Type</label>
              <select name="propertyType" className="form-select" value={form.propertyType} onChange={handleChange}>
                {PROPERTY_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Monthly Rent (XAF) *</label>
              <input name="monthlyRent" type="number" className="form-input" placeholder="150000"
                value={form.monthlyRent} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label className="form-label">Bedrooms</label>
              <input name="bedrooms" type="number" min="0" className="form-input"
                value={form.bedrooms} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label className="form-label">Bathrooms</label>
              <input name="bathrooms" type="number" min="0" className="form-input"
                value={form.bathrooms} onChange={handleChange} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Add Photos (Optional)</label>
            <input ref={fileRef} type="file" multiple accept="image/*" style={{ display: 'none' }}
              onChange={e => setFiles(Array.from(e.target.files))} />
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => fileRef.current.click()}>
              Upload Images
            </button>
            {files.length > 0 && <span className="text-secondary text-sm mt-1">{files.length} image(s) selected</span>}
          </div>
          <div className="flex gap-3 justify-end mt-2">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <><span className="spinner spinner-sm" /> Saving…</> : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
