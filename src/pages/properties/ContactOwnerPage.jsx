import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { propertiesAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { ArrowLeft, Send, CheckCircle, AlertCircle, Mail, User, Building2 } from 'lucide-react';

export default function ContactOwnerPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [property, setProperty] = useState(null);
  const [loadingProperty, setLoadingProperty] = useState(true);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    propertiesAPI.getOne(id)
      .then(({ data }) => {
        setProperty(data.data);
        setSubject(`Inquiry regarding: ${data.data.title}`);
      })
      .catch(() => navigate('/properties'))
      .finally(() => setLoadingProperty(false));
  }, [id, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) {
      setError('Please fill in both the subject and message.');
      return;
    }

    setSending(true);
    setError('');
    setSuccess('');

    try {
      const response = await propertiesAPI.contactOwner(id, { subject, message });
      setSuccess(response.data.message || 'Your inquiry email has been sent successfully!');
      setTimeout(() => {
        navigate(`/properties/${id}`);
      }, 2500);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send inquiry email. Please try again.');
    } finally {
      setSending(false);
    }
  };

  if (loadingProperty) {
    return (
      <div className="loading-page" style={{ minHeight: '60vh' }}>
        <div className="spinner" />
        <span className="text-secondary">Loading details…</span>
      </div>
    );
  }

  if (!property) return null;

  return (
    <div className="slide-up" style={{ maxWidth: 700, margin: '0 auto' }}>
      <button className="btn btn-ghost btn-sm mb-6" onClick={() => navigate(`/properties/${id}`)}>
        <ArrowLeft size={15} /> Back to Property Details
      </button>

      <div className="page-header">
        <h1 className="page-title font-display flex items-center gap-2">
          <Mail size={24} className="text-brand" /> Email Property Owner
        </h1>
        <p className="page-subtitle">Send an in-app email inquiry to the landlord/owner of this property.</p>
      </div>

      <div className="card mb-6" style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)' }}>
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2 text-sm text-secondary">
            <Building2 size={16} className="text-brand" />
            <span>Property: <strong>{property.title}</strong></span>
          </div>
          <div className="flex items-center gap-2 text-sm text-secondary">
            <User size={16} className="text-brand" />
            <span>Landlord: <strong>{property.owner?.name}</strong></span>
          </div>
        </div>
      </div>

      <div className="card">
        {error && (
          <div className="alert alert-danger mb-4 flex items-center gap-2">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}
        
        {success ? (
          <div className="text-center py-8 flex flex-col items-center gap-3">
            <CheckCircle size={48} color="var(--success-400)" />
            <h3 className="font-semibold text-lg" style={{ color: 'var(--text-primary)' }}>Message Sent!</h3>
            <p className="text-secondary text-sm">{success}</p>
            <span className="text-xs text-muted mt-2">Redirecting you back to property details...</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="form-group">
                <label className="form-label">From (Tenant)</label>
                <input
                  type="text"
                  className="form-input"
                  value={`${user?.name} (${user?.email})`}
                  disabled
                  style={{ opacity: 0.8, cursor: 'not-allowed' }}
                />
              </div>
              <div className="form-group">
                <label className="form-label">To (Owner)</label>
                <input
                  type="text"
                  className="form-input"
                  value={`${property.owner?.name} (${property.owner?.email})`}
                  disabled
                  style={{ opacity: 0.8, cursor: 'not-allowed' }}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Subject *</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Inquiry about the 3-Bedroom House"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Message *</label>
              <textarea
                className="form-textarea"
                rows="8"
                placeholder="Write your message to the owner here. Tell them about yourself, your desired moving date, or ask questions about the property..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
                style={{ resize: 'vertical', minHeight: 150 }}
              />
            </div>

            <div className="flex justify-end gap-3 mt-2">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => navigate(`/properties/${id}`)}
                disabled={sending}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary flex items-center gap-2"
                disabled={sending}
              >
                {sending ? (
                  <>
                    <span className="spinner spinner-sm" /> Sending...
                  </>
                ) : (
                  <>
                    <Send size={15} /> Send Email
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
