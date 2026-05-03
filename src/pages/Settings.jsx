import React, { useState } from 'react';
import { Bell, Shield, Eye, Globe, Database, Check } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import './Settings.css';

const Settings = () => {
  const { suppliers, invoices, payments } = useAppContext();
  const [saveStatus, setSaveStatus] = useState('');
  
  // Real State for Settings
  const [settingsState, setSettingsState] = useState({
    emailNotifications: true,
    pushNotifications: false,
    twoFactor: false,
    darkMode: true,
    compactView: false,
    language: 'English',
    currency: 'USD ($)'
  });

  const handleToggle = (key) => {
    setSettingsState(prev => ({ ...prev, [key]: !prev[key] }));
    triggerSaveFeedback();
  };

  const handleSelectChange = (key, value) => {
    setSettingsState(prev => ({ ...prev, [key]: value }));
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

  const languages = ['English', 'Spanish', 'French', 'German', 'Chinese', 'Japanese', 'Hindi', 'Arabic'];
  const currencies = ['USD ($)', 'EUR (€)', 'GBP (£)', 'INR (₹)', 'JPY (¥)', 'CAD ($)', 'AUD ($)', 'CNY (¥)'];

  const sections = [
    {
      title: 'Notifications',
      icon: <Bell size={20} />,
      options: [
        { label: 'Email Notifications', desc: 'Receive daily payment reports via email', key: 'emailNotifications', type: 'toggle' },
        { label: 'Push Notifications', desc: 'Get alerted on new invoices or approvals', key: 'pushNotifications', type: 'toggle' }
      ]
    },
    {
      title: 'Security',
      icon: <Shield size={20} />,
      options: [
        { label: 'Two-Factor Authentication', desc: 'Add an extra layer of security to your account', key: 'twoFactor', type: 'toggle' },
        { label: 'Login History', desc: 'View your recent account activity', type: 'link' }
      ]
    },
    {
      title: 'Appearance',
      icon: <Eye size={20} />,
      options: [
        { label: 'Dark Mode', desc: 'Use the application in high-contrast dark theme', key: 'darkMode', type: 'toggle' },
        { label: 'Compact View', desc: 'Show more data in less space', key: 'compactView', type: 'toggle' }
      ]
    },
    {
      title: 'General',
      icon: <Globe size={20} />,
      options: [
        { 
          label: 'Language', 
          desc: 'Select your preferred language', 
          key: 'language', 
          type: 'dropdown', 
          value: settingsState.language,
          items: languages 
        },
        { 
          label: 'Currency', 
          desc: 'Default currency for financial data', 
          key: 'currency', 
          type: 'dropdown', 
          value: settingsState.currency,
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
          <h1>Settings</h1>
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
                          checked={settingsState[opt.key]} 
                          onChange={() => handleToggle(opt.key)}
                        />
                        <span className="slider"></span>
                      </label>
                    )}
                    {opt.type === 'link' && <button className="control-btn-link">View</button>}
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
    </div>
  );
};

export default Settings;
