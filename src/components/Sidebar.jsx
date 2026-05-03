import React from 'react';
import { LayoutDashboard, Users, FileText, CreditCard, Settings, LogOut } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import './Sidebar.css';

const Sidebar = ({ activePage, setActivePage }) => {
  const { logout, t } = useAppContext();
  const menuItems = [
    { id: 'dashboard', label: t('dashboard'), icon: <LayoutDashboard size={20} /> },
    { id: 'suppliers', label: t('suppliers'), icon: <Users size={20} /> },
    { id: 'invoices', label: t('invoices'), icon: <FileText size={20} /> },
    { id: 'payments', label: t('payments'), icon: <CreditCard size={20} /> },
    { id: 'settings', label: t('settings'), icon: <Settings size={20} /> },
  ];

  return (
    <aside className="sidebar glass-panel">
      <div className="sidebar-header">
        <div className="logo-icon">S</div>
        <span className="logo-text">PayTrack</span>
      </div>

      <nav className="sidebar-nav">
        {menuItems.map((item) => (
          <button
            key={item.id}
            className={`nav-item ${activePage === item.id ? 'active' : ''}`}
            onClick={() => setActivePage(item.id)}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
        {/* Only show logout in the main nav on mobile */}
        <button className="nav-item logout mobile-only" onClick={() => logout()}>
          <LogOut size={20} />
          <span>{t('logout')}</span>
        </button>
      </nav>

      <div className="sidebar-footer desktop-only">
        <button 
          className={`nav-item ${activePage === 'settings' ? 'active' : ''}`}
          onClick={() => setActivePage('settings')}
        >
          <Settings size={20} />
          <span>{t('settings')}</span>
        </button>
        <button className="nav-item logout" onClick={() => logout()}>
          <LogOut size={20} />
          <span>{t('logout')}</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
