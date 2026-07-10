import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export const Dashboard = () => {
  const { user, logout, updateProfile, error: authError } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    if (!name || !email) {
      setMessage({ type: 'error', text: 'Name and email are required' });
      setLoading(false);
      return;
    }

    const result = await updateProfile({ name, email });
    setLoading(false);
    if (result.success) {
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
      setIsEditing(false);
    } else {
      setMessage({ type: 'error', text: result.error || 'Failed to update profile' });
    }
  };

  return (
    <div className="dashboard-container">
      <header className="dashboard-header glass">
        <div className="logo">
          <h1>SecureAuth</h1>
        </div>
        <div className="user-nav">
          <span className="welcome-tag">Hello, <strong>{user?.name}</strong></span>
          <button onClick={handleLogout} className="btn btn-outline">Log Out</button>
        </div>
      </header>

      <main className="dashboard-main">
        <div className="dashboard-grid">
          {/* Card 1: User Profile Display */}
          <div className="card glass profile-card animate-fade-in">
            <div className="card-header">
              <h3>User Profile</h3>
              <p>Your authentication details and account status</p>
            </div>
            
            <div className="profile-details">
              <div className="avatar-placeholder">
                {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>
              
              <div className="detail-item">
                <span className="label">User ID</span>
                <span className="value monospace">{user?.id || user?._id}</span>
              </div>
              <div className="detail-item">
                <span className="label">Full Name</span>
                <span className="value">{user?.name}</span>
              </div>
              <div className="detail-item">
                <span className="label">Email Address</span>
                <span className="value">{user?.email}</span>
              </div>
              <div className="detail-item">
                <span className="label">Role Permission</span>
                <span className="value badge">{user?.role || 'user'}</span>
              </div>
            </div>
          </div>

          {/* Card 2: Settings/Editing Profile */}
          <div className="card glass settings-card animate-fade-in delay-1">
            <div className="card-header">
              <h3>Profile Settings</h3>
              <p>Update your personal account credentials</p>
            </div>

            {message.text && (
              <div className={`alert alert-${message.type}`}>
                {message.text}
              </div>
            )}

            {!isEditing ? (
              <div className="settings-view">
                <p>Need to update your contact details? Click below to edit your username and contact email.</p>
                <button 
                  onClick={() => {
                    setName(user?.name || '');
                    setEmail(user?.email || '');
                    setIsEditing(true);
                  }} 
                  className="btn btn-secondary"
                >
                  Edit Profile Information
                </button>
              </div>
            ) : (
              <form onSubmit={handleUpdate} className="settings-form">
                <div className="form-group">
                  <label htmlFor="edit-name">Full Name</label>
                  <input
                    type="text"
                    id="edit-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={loading}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="edit-email">Email Address</label>
                  <input
                    type="email"
                    id="edit-email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading}
                    required
                  />
                </div>

                <div className="btn-group">
                  <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? 'Saving...' : 'Save Changes'}
                  </button>
                  <button 
                    type="button" 
                    onClick={() => {
                      setIsEditing(false);
                      setMessage({ type: '', text: '' });
                    }} 
                    className="btn btn-outline"
                    disabled={loading}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
