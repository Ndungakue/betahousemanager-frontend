import { Bell, Menu, Search, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { getFileUrl } from '../../services/api';
import './Topbar.css';

export default function Topbar({ onMenuToggle, sidebarCollapsed }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <header className="topbar">
      <div className="topbar__left">
        <button className="btn-icon topbar__menu-btn" onClick={onMenuToggle}>
          {sidebarCollapsed ? <Menu size={20} /> : <Menu size={20} />}
        </button>
        <div className="topbar__search">
          <Search size={15} className="topbar__search-icon" />
          <input
            type="text"
            placeholder="Search properties, tenants…"
            className="topbar__search-input"
          />
        </div>
      </div>

      <div className="topbar__right">
        <div className="topbar__greeting">
          {greeting()}, <strong>{user?.name?.split(' ')[0]}</strong>
        </div>
        <button className="btn-icon topbar__notif" title="Notifications">
          <Bell size={18} />
          <span className="topbar__notif-dot" />
        </button>
        <div
          className="avatar avatar-sm pointer"
          onClick={() => navigate('/profile')}
          title="My Profile"
        >
          {user?.avatar
            ? <img src={getFileUrl(user.avatar)} alt={user.name} style={{width:'100%',height:'100%',borderRadius:'50%',objectFit:'cover'}} />
            : initials
          }
        </div>
      </div>
    </header>
  );
}
