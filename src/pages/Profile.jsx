import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { User, Mail, Phone, MapPin, Briefcase, Save } from 'lucide-react';
import './Profile.css';

const Profile = () => {
  const { user, updateUser } = useAppContext();
  const [formData, setFormData] = useState(user);
  const [isEditing, setIsEditing] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    updateUser({
      ...formData,
      avatarText: formData.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
    });
    setIsEditing(false);
  };

  return (
    <div className="profile-view">
      <div className="page-header">
        <h1>User Profile</h1>
        <button 
          className="action-btn-outline" 
          onClick={() => setIsEditing(!isEditing)}
        >
          {isEditing ? 'Cancel' : 'Edit Profile'}
        </button>
      </div>

      <div className="profile-content glass-panel animate-fade-in">
        <div className="profile-header-section">
          <div className="profile-avatar-large">
            {user.avatarText}
          </div>
          <div className="profile-title">
            <h2>{user.name}</h2>
            <p>{user.role} • {user.department}</p>
          </div>
        </div>

        <form className="profile-form" onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label><User size={14} /> Full Name</label>
              <input 
                type="text" 
                name="name"
                value={formData.name} 
                onChange={handleChange}
                disabled={!isEditing}
                required
              />
            </div>
            <div className="form-group">
              <label><Briefcase size={14} /> Role</label>
              <input 
                type="text" 
                name="role"
                value={formData.role} 
                onChange={handleChange}
                disabled={!isEditing}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label><Mail size={14} /> Email Address</label>
              <input 
                type="email" 
                name="email"
                value={formData.email} 
                onChange={handleChange}
                disabled={!isEditing}
                required
              />
            </div>
            <div className="form-group">
              <label><Phone size={14} /> Phone Number</label>
              <input 
                type="tel" 
                name="phone"
                value={formData.phone} 
                onChange={handleChange}
                disabled={!isEditing}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label><MapPin size={14} /> Location</label>
              <input 
                type="text" 
                name="location"
                value={formData.location} 
                onChange={handleChange}
                disabled={!isEditing}
              />
            </div>
            <div className="form-group">
              <label><Briefcase size={14} /> Department</label>
              <input 
                type="text" 
                name="department"
                value={formData.department} 
                onChange={handleChange}
                disabled={!isEditing}
              />
            </div>
          </div>

          {isEditing && (
            <div className="form-actions">
              <button type="submit" className="save-btn">
                <Save size={18} /> Save Changes
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default Profile;
