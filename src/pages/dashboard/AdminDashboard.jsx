import { useEffect, useState } from 'react';
import { adminAPI } from '../../services/api';
import { Link } from 'react-router-dom';
import {
  Building2, Users, CreditCard, ShieldCheck,
  TrendingUp, Activity, ClipboardList, AlertTriangle
} from 'lucide-react';
import './Dashboard.css';

export default function AdminDashboard() {
  const [stats, setStats]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getStats()
      .then(({ data }) => setStats(data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="loading-page" style={{ minHeight: '60vh' }}>
      <div className="spinner" /><span className="text-secondary">Loading stats…</span>
    </div>
  );

  const cards = [
    { label: 'Total Users',      value: stats?.users?.total ?? 0,               icon: Users,       color: '#3570f8', bg: 'rgba(53,112,248,0.12)' },
    { label: 'Properties',       value: stats?.properties?.total ?? 0,           icon: Building2,   color: '#8b5cf6', bg: 'rgba(139,92,246,0.12)' },
    { label: 'Pending KYC',      value: stats?.verification?.pending ?? 0,       icon: ShieldCheck, color: '#f59e0b', bg: 'rgba(245,158,11,0.12)' },
    { label: 'Monthly Revenue',  value: `XAF ${(stats?.payments?.monthlyRevenue ?? 0).toLocaleString()}`, icon: CreditCard, color: '#10b981', bg: 'rgba(16,185,129,0.12)' },
  ];

  return (
    <div className="slide-up">
      <div className="page-header">
        <h1 className="page-title font-display">System Overview</h1>
        <p className="page-subtitle">Real-time platform analytics and controls</p>
      </div>

      {/* Stat Cards */}
      <div className="responsive-grid-stats mb-8">
        {cards.map(({ label, value, icon: Icon, color, bg }) => (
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

      {/* Quick Actions */}
      <div className="responsive-grid-3col gap-4">
        <div className="card dashboard-action-card">
          <div className="flex items-center gap-3 mb-4">
            <div className="stat-icon" style={{ background: 'rgba(245,158,11,0.12)', width: 40, height: 40 }}>
              <ShieldCheck size={18} color="#f59e0b" />
            </div>
            <div>
              <div className="font-semibold text-lg">KYC Queue</div>
              <div className="text-secondary text-sm">
              {stats?.verification?.pending ?? 0} pending reviews
              </div>
            </div>
          </div>
          <Link to="/admin/verification" className="btn btn-secondary btn-full btn-sm">
            Review Applications →
          </Link>
        </div>

        <div className="card dashboard-action-card">
          <div className="flex items-center gap-3 mb-4">
            <div className="stat-icon" style={{ background: 'rgba(53,112,248,0.12)', width: 40, height: 40 }}>
              <Users size={18} color="#3570f8" />
            </div>
            <div>
              <div className="font-semibold text-lg">User Management</div>
              <div className="text-secondary text-sm">Restrict or monitor accounts</div>
            </div>
          </div>
          <Link to="/admin/users" className="btn btn-secondary btn-full btn-sm">
            Manage Users →
          </Link>
        </div>

        <div className="card dashboard-action-card">
          <div className="flex items-center gap-3 mb-4">
            <div className="stat-icon" style={{ background: 'rgba(16,185,129,0.12)', width: 40, height: 40 }}>
              <ClipboardList size={18} color="#10b981" />
            </div>
            <div>
              <div className="font-semibold text-lg">Audit Logs</div>
              <div className="text-secondary text-sm">Track all system events</div>
            </div>
          </div>
          <Link to="/admin/audit" className="btn btn-secondary btn-full btn-sm">
            View Logs →
          </Link>
        </div>
      </div>

      {/* Occupancy */}
      {stats && (
        <div className="card mt-6">
          <div className="flex justify-between items-center mb-4">
            <div>
              <div className="font-semibold text-lg">Occupancy Rate</div>
              <div className="text-secondary text-sm">Platform-wide property occupancy</div>
            </div>
          <div className="text-3xl font-bold text-brand">
              {stats.properties?.occupancyRate ?? 0}%
            </div>
          </div>
          <div className="dashboard-progress-bar">
            <div className="dashboard-progress-fill"
              style={{ width: `${stats.properties?.occupancyRate ?? 0}%` }}
            />
          </div>
          <div className="flex justify-between mt-2">
          <span className="text-sm text-secondary">{stats.properties?.occupied ?? 0} occupied</span>
            <span className="text-sm text-secondary">{stats.properties?.vacant ?? 0} vacant</span>
          </div>
        </div>
      )}
    </div>
  );
}
