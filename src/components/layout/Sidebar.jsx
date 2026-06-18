import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getFileUrl } from '../../services/api';
import {
  LayoutDashboard, Building2, FileText, Wrench, CreditCard,
  ShieldCheck, Users, ClipboardList, BarChart3, LogOut,
  Home, ChevronRight, Shield
} from 'lucide-react';
import './Sidebar.css';

const ADMIN_LINKS = [
  { to: '/dashboard',          icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/admin',              icon: BarChart3,        label: 'Analytics' },
  { to: '/admin/users',        icon: Users,            label: 'Users' },
  { to: '/admin/verification', icon: ShieldCheck,      label: 'KYC Queue' },
  { to: '/admin/audit',        icon: ClipboardList,    label: 'Audit Logs' },
  { to: '/maintenance',        icon: Wrench,           label: 'Maintenance' },
  { to: '/payments',           icon: CreditCard,       label: 'Payments' },
];

const NAV_SECTIONS = {
  Owner: [
    { to: '/dashboard',    icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/properties',   icon: Building2,        label: 'Properties' },
    { to: '/leases',       icon: FileText,         label: 'Leases' },
    { to: '/payments',     icon: CreditCard,       label: 'Payments' },
    { to: '/maintenance',  icon: Wrench,           label: 'Maintenance' },
    { to: '/verification', icon: ShieldCheck,      label: 'Verification' },
  ],
  Tenant: [
    { to: '/dashboard',  icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/properties', icon: Building2,       label: 'Browse Properties' },
    { to: '/my-lease',   icon: Home,             label: 'My Lease' },
    { to: '/payments',   icon: CreditCard,       label: 'Payments' },
    { to: '/maintenance',icon: Wrench,           label: 'Maintenance' },
  ],
};

export default function Sidebar({ collapsed, onToggle }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Build admin nav dynamically: add Sub-Admins link only for SuperAdmin
  const buildAdminLinks = () => {
    const links = [...ADMIN_LINKS];
    if (user?.adminRole === 'SuperAdmin') {
      links.splice(3, 0, { to: '/admin/sub-admins', icon: Shield, label: 'Sub-Admins' });
    }
    return links;
  };

  const links = user?.role === 'Admin' ? buildAdminLinks() : (NAV_SECTIONS[user?.role] || []);

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  return (
    <aside className={`sidebar ${collapsed ? 'sidebar--collapsed' : 'sidebar--open'}`}>
      {/* Logo */}
      <div className="sidebar__logo" onClick={() => navigate('/dashboard')}>
        <img src="/logo.png" alt="PropManager" className="sidebar__logo-img" />
      </div>

      {/* Nav */}
      <nav className="sidebar__nav">
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/dashboard'}
            className={({ isActive }) =>
              `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`
            }
          >
            <Icon size={18} className="sidebar__link-icon" />
            {!collapsed && <span className="sidebar__link-label">{label}</span>}
            {!collapsed && <ChevronRight size={14} className="sidebar__link-arrow" />}
          </NavLink>
        ))}
      </nav>

      {/* Bottom */}
      <div className="sidebar__footer">
        <div className="sidebar__user" onClick={() => navigate('/profile')}>
          <div className="avatar avatar-sm">
            {user?.avatar
              ? <img src={getFileUrl(user.avatar)} alt={user.name} style={{width:'100%',height:'100%',borderRadius:'50%',objectFit:'cover'}} />
              : initials
            }
          </div>
          {!collapsed && (
            <div className="sidebar__user-info">
              <span className="sidebar__user-name truncate">{user?.name}</span>
              <span className="sidebar__user-role">
                {user?.role}
                {user?.adminRole && (
                  <span style={{ marginLeft: 4, fontSize: 9, opacity: 0.7, fontWeight: 700, textTransform: 'uppercase' }}>
                    [{user.adminRole}]
                  </span>
                )}
              </span>
            </div>
          )}
        </div>
        <button className="sidebar__logout btn-icon" onClick={logout} title="Logout">
          <LogOut size={16} />
        </button>
      </div>
    </aside>
  );
}
