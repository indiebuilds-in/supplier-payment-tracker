import React, { useState } from 'react';
import { Bell, Shield, Eye, Globe, Database, Check } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { subDays } from 'date-fns';
import './Settings.css';

const Settings = () => {
  const { suppliers, invoices, payments, settings, updateSettings, t } = useAppContext();
  const [saveStatus, setSaveStatus] = useState('');
  const [showHistory, setShowHistory] = useState(false);

  const [history] = useState([
    { date: new Date().toLocaleString(), device: 'Chrome / Windows', location: 'Current Session' },
    { date: subDays(new Date(), 1).toLocaleString(), device: 'Android App', location: 'New York, US' },
    { date: subDays(new Date(), 3).toLocaleString(), device: 'Safari / iPhone', location: 'Mumbai, IN' }
  ]);

  const handleToggle = (key) => {
    if (key === 'twoFactor') {
      // Simulation for 2FA
      triggerSaveFeedback();
      return;
    }
    
    // Map settings keys to AppContext keys
    const map = {
      darkMode: 'theme',
      compactView: 'compact'
    };
    
    const contextKey = map[key] || key;
    const newValue = contextKey === 'theme' 
      ? (settings.theme === 'dark' ? 'light' : 'dark')
      : !settings[contextKey];

    updateSettings({ [contextKey]: newValue });
    triggerSaveFeedback();
  };

  const handleSelectChange = (key, value) => {
    updateSettings({ [key]: value });
    triggerSaveFeedback();
  };

  const triggerSaveFeedback = () => {
    setSaveStatus('Saving...');
    setTimeout(() => {
      setSaveStatus('All changes saved');
      setTimeout(() => setSaveStatus(''), 2000);
    }, 800);
  };

  const convertToCSV = (data) => {
    if (data.length === 0) return '';
    const headers = Object.keys(data[0]);
    const rows = data.map(obj => headers.map(header => JSON.stringify(obj[header] || '')).join(','));
    return [headers.join(','), ...rows].join('\n');
  };

  const handleExport = (type) => {
    let dataToExport = [];
    let filename = '';

    if (type === 'suppliers') {
      dataToExport = suppliers;
      filename = 'suppliers_export.csv';
    } else if (type === 'invoices') {
      dataToExport = invoices;
      filename = 'invoices_export.csv';
    } else {
      dataToExport = payments;
      filename = 'payments_export.csv';
    }

    if (dataToExport.length === 0) {
      setSaveStatus(`No ${type} data to export`);
      setTimeout(() => setSaveStatus(''), 2000);
      return;
    }

    const csvData = convertToCSV(dataToExport);
    const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    setSaveStatus(`Exported ${type} to CSV`);
    setTimeout(() => setSaveStatus(''), 2000);
  };

  const handleCloudSync = () => {
    setSaveStatus('Syncing with Firebase...');
    setTimeout(() => {
      setSaveStatus('Sync Complete');
      setTimeout(() => setSaveStatus(''), 2000);
    }, 1500);
  };

  const languages = ['English', 'Spanish', 'French', 'Hindi'];
  const currencies = ['USD ($)', 'EUR (€)', 'GBP (£)', 'INR (₹)', 'JPY (¥)', 'CAD ($)', 'AUD ($)', 'CNY (¥)'];

  const sections = [
    {
      title: t('notifications'),
      icon: <Bell size={20} />,
      options: [
        { label: 'Email Notifications', desc: 'Receive daily payment reports via email', key: 'emailNotifications', type: 'toggle', checked: true },
        { label: 'Push Notifications', desc: 'Get alerted on new invoices or approvals', key: 'pushNotifications', type: 'toggle', checked: false }
      ]
    },
    {
      title: 'Security',
      icon: <Shield size={20} />,
      options: [
        { label: 'Two-Factor Authentication', desc: 'Add an extra layer of security to your account', key: 'twoFactor', type: 'toggle', checked: false },
        { label: 'Login History', desc: 'View your recent account activity', type: 'link', action: () => setShowHistory(true) }
      ]
    },
    {
      title: 'Appearance',
      icon: <Eye size={20} />,
      options: [
        { label: 'Dark Mode', desc: 'Use the application in high-contrast dark theme', key: 'darkMode', type: 'toggle', checked: settings.theme === 'dark' },
        { label: 'Compact View', desc: 'Show more data in less space', key: 'compactView', type: 'toggle', checked: settings.compact }
      ]
    },
    {
      title: t('general'),
      icon: <Globe size={20} />,
      options: [
        { 
          label: 'Language', 
          desc: 'Select your preferred language', 
          key: 'language', 
          type: 'dropdown', 
          value: settings.language,
          items: languages 
        },
        { 
          label: 'Currency', 
          desc: 'Default currency for financial data', 
          key: 'currency', 
          type: 'dropdown', 
          value: settings.currency,
          items: currencies 
        }
      ]
    },
    {
      title: 'Data Management',
      icon: <Database size={20} />,
      options: [
        { 
          label: 'Export Data', 
          desc: 'Download your data in CSV format', 
          type: 'multi-export', 
          actions: [
            { label: 'Suppliers', fn: () => handleExport('suppliers') },
            { label: 'Invoices', fn: () => handleExport('invoices') },
            { label: 'Payments', fn: () => handleExport('payments') }
          ] 
        },
        { label: 'Cloud Sync', desc: 'Force a manual database synchronization', type: 'button', action: handleCloudSync }
      ]
    }
  ];

  return (
    <div className="settings-view">
      <div className="page-header">
        <div className="header-info">
          <h1>{t('settings')}</h1>
          {saveStatus && <span className="save-status"><Check size={14} /> {saveStatus}</span>}
        </div>
      </div>

      <div className="settings-grid">
        {sections.map((section, idx) => (
          <div key={idx} className="settings-section glass-panel animate-fade-in" style={{ animationDelay: `${idx * 0.1}s` }}>
            <div className="section-header">
              <div className="section-icon">{section.icon}</div>
              <h3>{section.title}</h3>
            </div>
            <div className="options-list">
              {section.options.map((opt, oIdx) => (
                <div key={oIdx} className="option-item">
                  <div className="option-info">
                    <h4>{opt.label}</h4>
                    <p>{opt.desc}</p>
                  </div>
                  <div className="option-control">
                    {opt.type === 'toggle' && (
                      <label className="toggle-switch">
                        <input 
                          type="checkbox" 
                          checked={opt.checked} 
                          onChange={() => handleToggle(opt.key)}
                        />
                        <span className="slider"></span>
                      </label>
                    )}
                    {opt.type === 'link' && <button className="control-btn-link" onClick={opt.action}>View</button>}
                    {opt.type === 'dropdown' && (
                      <select 
                        className="control-select" 
                        value={opt.value} 
                        onChange={(e) => handleSelectChange(opt.key, e.target.value)}
                      >
                        {opt.items.map(item => <option key={item} value={item}>{item}</option>)}
                      </select>
                    )}
                    {opt.type === 'multi-export' && (
                      <div className="multi-btn-group">
                        {opt.actions.map((act, aIdx) => (
                          <button key={aIdx} className="control-btn-outline sm" onClick={act.fn}>
                            {act.label}
                          </button>
                        ))}
                      </div>
                    )}
                    {opt.type === 'button' && (
                      <button className="control-btn-outline" onClick={opt.action}>
                        Action
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {showHistory && (
        <div className="modal-overlay" onClick={() => setShowHistory(false)}>
          <div className="modal-content glass-panel animate-scale-in" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Recent Login History</h3>
              <button className="close-modal" onClick={() => setShowHistory(false)}>×</button>
            </div>
            <div className="history-list">
              {history.map((item, i) => (
                <div key={i} className="history-item">
                  <div className="history-main">
                    <span className="history-date">{item.date}</span>
                    <span className="history-device">{item.device}</span>
                  </div>
                  <span className="history-location">{item.location}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;
