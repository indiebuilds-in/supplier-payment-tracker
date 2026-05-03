import React from 'react';
import { useAppContext } from '../context/AppContext';
import { Bell, Shield, Eye, Globe, Database } from 'lucide-react';
import './Settings.css';

const Settings = () => {
  const { user } = useAppContext();

  const settingsSections = [
    {
      title: 'Notifications',
      icon: <Bell size={20} />,
      options: [
        { label: 'Email Notifications', description: 'Receive daily payment reports via email', type: 'toggle' },
        { label: 'Push Notifications', description: 'Get alerted on new invoices or approvals', type: 'toggle' }
      ]
    },
    {
      title: 'Security',
      icon: <Shield size={20} />,
      options: [
        { label: 'Two-Factor Authentication', description: 'Add an extra layer of security to your account', type: 'toggle' },
        { label: 'Login History', description: 'View your recent account activity', type: 'link' }
      ]
    },
    {
      title: 'Appearance',
      icon: <Eye size={20} />,
      options: [
        { label: 'Dark Mode', description: 'Use the application in high-contrast dark theme', type: 'toggle', default: true },
        { label: 'Compact View', description: 'Show more data in less space', type: 'toggle' }
      ]
    },
    {
      title: 'General',
      icon: <Globe size={20} />,
      options: [
        { label: 'Language', description: 'Select your preferred language', type: 'select', value: 'English' },
        { label: 'Currency', description: 'Default currency for financial data', type: 'select', value: 'USD ($)' }
      ]
    },
    {
      title: 'Data Management',
      icon: <Database size={20} />,
      options: [
        { label: 'Export Data', description: 'Download your payment and supplier history', type: 'button' },
        { label: 'Cloud Sync', description: 'Force a manual database synchronization', type: 'button' }
      ]
    }
  ];

  return (
    <div className="settings-view">
      <div className="page-header">
        <h1>Settings</h1>
      </div>

      <div className="settings-grid">
        {settingsSections.map((section, idx) => (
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
                    <p>{opt.description}</p>
                  </div>
                  <div className="option-control">
                    {opt.type === 'toggle' && (
                      <label className="toggle-switch">
                        <input type="checkbox" defaultChecked={opt.default} />
                        <span className="slider"></span>
                      </label>
                    )}
                    {opt.type === 'link' && <button className="control-btn-link">View</button>}
                    {opt.type === 'select' && <div className="control-select">{opt.value}</div>}
                    {opt.type === 'button' && <button className="control-btn-outline">Action</button>}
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
