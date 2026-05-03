import React, { useState } from 'react';
import { AppProvider, useAppContext } from './context/AppContext';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Suppliers from './pages/Suppliers';
import Invoices from './pages/Invoices';
import Payments from './pages/Payments';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import Login from './pages/Login';
import './App.css';

const MainApp = () => {
  const [activePage, setActivePage] = useState('dashboard');
  const { user, loadingAuth } = useAppContext();

  if (loadingAuth) {
    return (
      <div style={{ display: 'flex', height: '100vh', justifyContent: 'center', alignItems: 'center', color: 'white', background: 'var(--bg-primary)' }}>
        <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard': return <Dashboard />;
      case 'suppliers': return <Suppliers />;
      case 'invoices': return <Invoices />;
      case 'payments': return <Payments />;
      case 'profile': return <Profile />;
      case 'settings': return <Settings />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="app-container">
      <Sidebar activePage={activePage} setActivePage={setActivePage} />
      <main className="main-content animate-fade-in">
        <header className="main-header">
          <div className="header-search">
            <input type="text" placeholder="Search invoices, suppliers..." className="glass-panel" />
          </div>
          <div className="user-profile" onClick={() => setActivePage('profile')} style={{ cursor: 'pointer' }}>
            <div className="avatar">{user.avatarText}</div>
            <div className="user-info">
              <span className="user-name">{user.name}</span>
              <span className="user-role">{user.role}</span>
            </div>
          </div>
        </header>
        <div className="page-container">
          {renderPage()}
        </div>
      </main>
    </div>
  );
};

function App() {
  return (
    <AppProvider>
      <MainApp />
    </AppProvider>
  );
}

export default App;
