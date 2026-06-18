import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { maintenanceAPI, getFileUrl } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { ArrowLeft, Send, Star, AlertCircle } from 'lucide-react';
import './Maintenance.css';

const STATUS_OPTIONS = ['Pending', 'In Progress', 'Completed', 'Cancelled'];
const STATUS_BADGE   = { Pending: 'badge-warning', 'In Progress': 'badge-primary', Completed: 'badge-success', Cancelled: 'badge-muted' };

export default function MaintenanceDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isTenant, isAdmin } = useAuth();
  const [ticket, setTicket]   = useState(null);
  const [messages, setMessages] = useState([]);
  const [msgText, setMsgText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [rating, setRating]   = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const bottomRef = useRef();

  useEffect(() => {
    Promise.all([
      maintenanceAPI.getOne(id),
      maintenanceAPI.getMessages(id),
    ])
      .then(([t, m]) => { setTicket(t.data.data); setMessages(m.data.data ?? []); })
      .catch(() => navigate('/maintenance'))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const handleStatusUpdate = async (status) => {
    try {
      const { data } = await maintenanceAPI.updateStatus(id, { status });
      setTicket(data.data);
    } catch (err) { alert(err.response?.data?.message || 'Failed.'); }
  };

  const handleSend = async e => {
    e.preventDefault();
    if (!msgText.trim()) return;
    setSending(true);
    try {
      const { data } = await maintenanceAPI.sendMessage(id, { message: msgText });
      setMessages(ms => [...ms, data.data]);
      setMsgText('');
    } catch { /* silent */ }
    finally { setSending(false); }
  };

  const handleRate = async (val) => {
    setRating(val);
    try {
      await maintenanceAPI.rate(id, { rating: val });
    } catch { /* silent */ }
  };

  if (loading) return <div className="loading-page" style={{ minHeight: '60vh' }}><div className="spinner" /></div>;
  if (!ticket) return null;

  const isOwner  = user?.role === 'Owner';
  const canUpdateStatus = isOwner || isAdmin;

  return (
    <div className="slide-up">
      <button className="btn btn-ghost btn-sm mb-6" onClick={() => navigate('/maintenance')}>
        <ArrowLeft size={15} /> Back to Maintenance
      </button>

      <div className="maint-detail-grid">
        {/* Left: Ticket info */}
        <div className="flex flex-col gap-4">
          <div className="card">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h1 className="page-title font-display" style={{ fontSize: 22 }}>{ticket.issueType}</h1>
                <div className="text-secondary text-sm mt-1">{ticket.property?.title} · {ticket.property?.city}</div>
              </div>
              <span className={`badge ${STATUS_BADGE[ticket.status] ?? 'badge-muted'}`}>{ticket.status}</span>
            </div>

            <p className="text-secondary" style={{ lineHeight: 1.8 }}>{ticket.description}</p>

            <div className="grid grid-cols-2 gap-4 mt-4">
              {[
                { label: 'Priority', value: <span className={`badge ${ticket.priority === 'Emergency' ? 'badge-danger' : ticket.priority === 'High' ? 'badge-warning' : 'badge-muted'}`}>{ticket.priority}</span> },
                { label: 'Tenant',   value: ticket.tenant?.name },
                { label: 'Submitted', value: new Date(ticket.createdAt).toLocaleDateString('en-GB', { day:'numeric', month:'short', year:'numeric' }) },
                { label: 'Completed', value: ticket.completedAt ? new Date(ticket.completedAt).toLocaleDateString() : '—' },
              ].map(({ label, value }) => (
                <div key={label}>
                  <div className="text-muted" style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</div>
                  <div className="font-medium mt-1">{value}</div>
                </div>
              ))}
            </div>

            {/* Images */}
            {ticket.images?.length > 0 && (
              <div className="flex gap-3 mt-4 flex-wrap">
                {ticket.images.map((img, i) => (
                  <img key={i} src={getFileUrl(img)} alt={`issue-${i}`}
                    className="maint-img-thumb" onClick={() => window.open(getFileUrl(img), '_blank')} />
                ))}
              </div>
            )}
          </div>

          {/* Status update (Owner/Admin only) */}
          {canUpdateStatus && ticket.status !== 'Completed' && ticket.status !== 'Cancelled' && (
            <div className="card">
              <div className="font-semibold mb-3">Update Status</div>
              <div className="flex gap-2 flex-wrap">
                {STATUS_OPTIONS.filter(s => s !== ticket.status).map(s => (
                  <button key={s} className="btn btn-secondary btn-sm" onClick={() => handleStatusUpdate(s)}>
                    Mark as {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Tenant Rating (after completion) */}
          {isTenant && ticket.status === 'Completed' && (
            <div className="card">
              <div className="font-semibold mb-3">Rate this Resolution</div>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map(v => (
                  <button key={v} className="maint-star-btn"
                    onClick={() => handleRate(v)}
                    onMouseEnter={() => setHoverRating(v)}
                    onMouseLeave={() => setHoverRating(0)}>
                    <Star size={24} fill={(hoverRating || rating || ticket.tenantRating) >= v ? '#f59e0b' : 'none'}
                      color={(hoverRating || rating || ticket.tenantRating) >= v ? '#f59e0b' : 'var(--text-muted)'} />
                  </button>
                ))}
              </div>
              {(rating || ticket.tenantRating) > 0 && (
                <div className="text-secondary text-sm mt-2">
                  You rated this {rating || ticket.tenantRating}/5 stars
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Chat */}
        <div className="card maint-chat-card">
          <div className="font-semibold mb-4">Chat Thread</div>
          <div className="maint-chat-messages">
            {messages.length === 0 ? (
              <div className="empty-state" style={{ padding: 'var(--space-6)' }}>
                <p className="text-secondary text-sm">No messages yet. Start the conversation.</p>
              </div>
            ) : (
              messages.map(m => {
                const isMe = m.sender?._id === user?._id;
                return (
                  <div key={m._id} className={`maint-msg ${isMe ? 'maint-msg--me' : ''}`}>
                    <div className="maint-msg-bubble">
                      {!isMe && <div className="maint-msg-sender">{m.sender?.name}</div>}
                      <div className="maint-msg-text">{m.message}</div>
                      <div className="maint-msg-time">
                        {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={bottomRef} />
          </div>

          <form onSubmit={handleSend} className="maint-chat-input">
            <input className="form-input flex-1" placeholder="Type a message…"
              value={msgText} onChange={e => setMsgText(e.target.value)} />
            <button type="submit" className="btn btn-primary btn-icon" disabled={sending || !msgText.trim()}>
              {sending ? <span className="spinner spinner-sm" /> : <Send size={16} />}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
