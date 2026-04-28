import React, { useState } from 'react';
import { getMediaUrl, updateProfile } from '../../services/api';
import Icon from '../Icon';

const Profile = ({ user, theme, onUpdate }) => {
  const [username, setUsername] = useState(user.username || '');
  const [email, setEmail] = useState(user.email || '');
  const [bio, setBio] = useState(user.bio || '');
  const [location, setLocation] = useState(user.location || '');
  const [website, setWebsite] = useState(user.website || '');
  const [avatar, setAvatar] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const formData = new FormData();
      formData.append('username', username);
      formData.append('email', email);
      formData.append('bio', bio);
      formData.append('location', location);
      formData.append('website', website);
      if (avatar) {
        formData.append('avatar', avatar);
      }

      const updatedUserResponse = await updateProfile(formData);
      // 后端只返回了基础信息，我们需要合并原来的用户信息（如 token）
      const newUserData = { ...user, ...updatedUserResponse };
      onUpdate(newUserData);
      setMessage('Profile updated successfully!');
    } catch (error) {
      console.error('Update profile error:', error);
      setMessage('Failed to update profile: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="profile-container-outer">
      <div className="profile-card" style={{ borderTop: `4px solid ${theme?.primaryColor}` }}>
        <div className="profile-header-section">
          <h2>User Profile</h2>
          <p>Manage your personal information and account settings</p>
        </div>

        {message && (
          <div className={`profile-message-banner ${message.includes('success') ? 'success' : 'error'}`}>
            <Icon name={message.includes('success') ? 'check' : 'x'} size={18} style={{ marginRight: 8 }} /> {message}
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="profile-form-refined">
          <div className="avatar-upload-section">
            <div className="avatar-preview-wrapper">
              <img 
                src={avatar ? URL.createObjectURL(avatar) : (user.avatarUrl ? getMediaUrl(user.avatarUrl) : `https://ui-avatars.com/api/?name=${user.username}&background=random`)} 
                alt="Avatar Preview" 
                className="profile-avatar-large"
              />
              <label htmlFor="avatar-input" className="avatar-edit-overlay">
                <span>Change Photo</span>
              </label>
            </div>
            <input 
              id="avatar-input"
              type="file" 
              accept="image/*" 
              onChange={(e) => setAvatar(e.target.files[0])} 
              style={{ display: 'none' }}
            />
          </div>

          <div className="form-grid">
            <div className="form-field">
              <label>Username</label>
              <div className="input-wrapper">
                <span className="input-icon"><Icon name="user" size={16} /></span>
                <input 
                  type="text" 
                  value={username} 
                  onChange={(e) => setUsername(e.target.value)} 
                  placeholder="Your username"
                  required 
                />
              </div>
            </div>
            
            <div className="form-field">
              <label>Email Address</label>
              <div className="input-wrapper">
                <span className="input-icon"><Icon name="mail" size={16} /></span>
                <input 
                  type="email" 
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)} 
                  placeholder="your.email@example.com"
                  required 
                />
              </div>
            </div>

            <div className="form-field">
              <label>Location</label>
              <div className="input-wrapper">
                <span className="input-icon"><Icon name="location" size={16} /></span>
                <input 
                  type="text" 
                  value={location} 
                  onChange={(e) => setLocation(e.target.value)} 
                  placeholder="e.g. Shanghai"
                />
              </div>
            </div>

            <div className="form-field">
              <label>Website</label>
              <div className="input-wrapper">
                <span className="input-icon"><Icon name="link" size={16} /></span>
                <input 
                  type="url" 
                  value={website} 
                  onChange={(e) => setWebsite(e.target.value)} 
                  placeholder="https://example.com"
                />
              </div>
            </div>
          </div>

          <div className="form-field full-width">
            <label>Bio</label>
            <textarea
              className="profile-textarea"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Write something about yourself..."
              rows={4}
            />
          </div>

          <div className="profile-meta-grid">
            <div className="meta-item">
              <span className="meta-label">User ID</span>
              <span className="meta-value">{user.userId || user.id || '-'}</span>
            </div>
            <div className="meta-item">
              <span className="meta-label">Joined</span>
              <span className="meta-value">{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '-'}</span>
            </div>
            <div className="meta-item">
              <span className="meta-label">Last Login</span>
              <span className="meta-value">{user.lastLogin ? new Date(user.lastLogin).toLocaleString() : '-'}</span>
            </div>
          </div>

          <div className="profile-actions">
            <button 
              type="submit" 
              className="update-profile-btn"
              disabled={loading}
              style={{ background: `linear-gradient(135deg, ${theme?.secondaryColor || 'var(--secondary-color)'}, ${theme?.primaryColor || 'var(--primary-color)'})` }}
            >
              {loading ? (
                <span className="loading-spinner-small"></span>
              ) : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Profile;
