import { useEffect, useState } from 'react';
import { adminAPI } from '../../services/api';
import { Activity, Clock, User, Shield, Info, AlertTriangle, Search, Filter } from 'lucide-react';

const ACTION_COLORS = {
  'LOGIN': 'var(--primary-400)',
  'UPDATE': 'var(--warning-400)',
  'DELETE': 'var(--danger-400)',
  'CREATE': 'var(--success-400)',
  'VERIFY': 'var(--accent-400)',
};

export default function AdminAuditPage() {
  const [logs, setLogs]       = useState([]);
  const [total, setTotal]     = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage]       = useState(1);
  const LIMIT = 20;

  useEffect(() => {
    setLoading(true);
    adminAPI.getAuditLogs({ page, limit: LIMIT })
      .then(({ data }) => {
        setLogs(data.data);
        setTotal(data.total);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [page]);

  const pages = Math.ceil(total / LIMIT);

  return (
    <div className="slide-up">
      <div className="page-header">
        <h1 className="page-title font-display">System Audit Logs</h1>
        <p className="page-subtitle">Historical record of all administrative and critical system events</p>
      </div>

      {loading ? (
        <div className="loading-page" style={{ minHeight: '40vh' }}><div className="spinner" /></div>
      ) : logs.length === 0 ? (
        <div className="empty-state">
          <Activity size={48} className="empty-state-icon" />
          <h3>No audit logs found</h3>
          <p>System events will be recorded here.</p>
        </div>
      ) : (
        <div className="card">
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Event</th>
                  <th>Performed By</th>
                  <th>Target</th>
                  <th>IP Address</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {logs.map(log => {
                  const actionType = log.action?.split('_')[0] || 'INFO';
                  return (
                    <tr key={log._id}>
                      <td>
                        <div className="flex items-center gap-2">
                          <div style={{ width: 8, height: 8, borderRadius: '50%', background: ACTION_COLORS[actionType] || 'var(--text-muted)' }} />
                          <div>
                            <div className="font-medium" style={{ color: 'var(--text-primary)' }}>{log.action}</div>
                            <div className="text-muted" style={{ fontSize: 11 }}>{log.description}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="flex items-center gap-2">
                          <div className="avatar avatar-xs">{log.user?.name?.[0]}</div>
                          <span style={{ fontSize: 13 }}>{log.user?.name || 'System'}</span>
                        </div>
                      </td>
                      <td>
                        <div className="text-secondary" style={{ fontSize: 12 }}>{log.targetType || '—'}</div>
                        <div className="font-mono text-muted" style={{ fontSize: 10 }}>{log.targetId || '—'}</div>
                      </td>
                      <td className="font-mono text-muted" style={{ fontSize: 11 }}>{log.ipAddress || '—'}</td>
                      <td style={{ fontSize: 12 }}>
                        {new Date(log.createdAt).toLocaleString('en-GB', {
                          day: 'numeric', month: 'short',
                          hour: '2-digit', minute: '2-digit', second: '2-digit'
                        })}
                      </td>
                    </tr>
                  );
                })}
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
