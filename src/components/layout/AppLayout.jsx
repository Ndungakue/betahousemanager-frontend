import { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

function isMobile() {
  return typeof window !== 'undefined' && window.innerWidth <= 1024;
}

export default function AppLayout() {
  // On mobile: collapsed=true means sidebar hidden (off-canvas)
  // On desktop: collapsed controls the narrow/wide state
  const [collapsed, setCollapsed] = useState(isMobile());
  const [mobileView, setMobileView] = useState(isMobile());

  useEffect(() => {
    const onResize = () => {
      const mobile = window.innerWidth <= 1024;
      setMobileView(mobile);
      if (!mobile) {
        // Coming back to desktop — ensure sidebar is visible (expanded)
        setCollapsed(false);
      } else {
        // Entering mobile — hide sidebar
        setCollapsed(true);
      }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return (
    <div className="app-layout">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(c => !c)} />
      {/* Backdrop — only rendered/activated on mobile when sidebar is open */}
      {mobileView && (
        <div
          className={`sidebar-backdrop${!collapsed ? ' sidebar-backdrop--visible' : ''}`}
          onClick={() => setCollapsed(true)}
        />
      )}
      <div className="main-content">
        <Topbar onMenuToggle={() => setCollapsed(c => !c)} sidebarCollapsed={collapsed} />
        <main className="page-container">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
