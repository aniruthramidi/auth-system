import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { apiRequest } from '../utils/api.js';

export const Dashboard = () => {
  const { user, logout, updateProfile } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const navigate = useNavigate();

  // Tab State
  const [activeTab, setActiveTab] = useState('profile');

  // Admin Panel State
  const [usersList, setUsersList] = useState([]);
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminMessage, setAdminMessage] = useState({ type: '', text: '' });
  
  // Add User State
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [newUserRole, setNewUserRole] = useState('user');
  const [addingUser, setAddingUser] = useState(false);

  const isAdmin = user?.role === 'admin';

  // Fetch Users for Admin Panel
  const fetchUsers = async () => {
    if (!isAdmin) return;
    setAdminLoading(true);
    try {
      const response = await apiRequest('/users');
      const data = await response.json();
      if (response.ok) {
        setUsersList(data.users || []);
      } else {
        setAdminMessage({ type: 'error', text: data.message || 'Failed to fetch users' });
      }
    } catch (err) {
      setAdminMessage({ type: 'error', text: 'Error connecting to server' });
    } finally {
      setAdminLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'admin') {
      fetchUsers();
    }
  }, [activeTab]);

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

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setAddingUser(true);
    setAdminMessage({ type: '', text: '' });

    try {
      const response = await apiRequest('/users', {
        method: 'POST',
        body: JSON.stringify({
          name: newUserName,
          email: newUserEmail,
          password: newUserPassword,
          role: newUserRole,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setAdminMessage({ type: 'success', text: `User "${newUserName}" created successfully!` });
        setNewUserName('');
        setNewUserEmail('');
        setNewUserPassword('');
        setNewUserRole('user');
        fetchUsers();
      } else {
        setAdminMessage({ type: 'error', text: data.message || 'Failed to create user' });
      }
    } catch (err) {
      setAdminMessage({ type: 'error', text: 'Server connection error' });
    } finally {
      setAddingUser(false);
    }
  };

  const handleDeleteUser = async (targetUserId, targetUserName) => {
    const currentUserId = user?.id || user?._id;
    if (targetUserId === currentUserId) {
      setAdminMessage({ type: 'error', text: 'You cannot delete your own admin account!' });
      return;
    }

    if (!window.confirm(`Are you sure you want to delete user "${targetUserName}"?`)) {
      return;
    }

    setAdminLoading(true);
    setAdminMessage({ type: '', text: '' });

    try {
      const response = await apiRequest(`/users/${targetUserId}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (response.ok) {
        setAdminMessage({ type: 'success', text: `User "${targetUserName}" deleted successfully!` });
        fetchUsers();
      } else {
        setAdminMessage({ type: 'error', text: data.message || 'Failed to delete user' });
      }
    } catch (err) {
      setAdminMessage({ type: 'error', text: 'Server connection error' });
    } finally {
      setAdminLoading(false);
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
        {/* Navigation Tabs for Admin */}
        {isAdmin && (
          <div className="tabs-navigation animate-fade-in">
            <button 
              onClick={() => setActiveTab('profile')} 
              className={`tab-btn ${activeTab === 'profile' ? 'active' : ''}`}
            >
              My Profile
            </button>
            <button 
              onClick={() => setActiveTab('admin')} 
              className={`tab-btn ${activeTab === 'admin' ? 'active' : ''}`}
            >
              Admin Management
            </button>
          </div>
        )}

        {activeTab === 'profile' ? (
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
        ) : (
          /* Admin View */
          <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
            {/* Card 1: Users Table */}
            <div className="card glass profile-card animate-fade-in" style={{ gridColumn: 'span 2' }}>
              <div className="card-header">
                <h3>System Users</h3>
                <p>Manage active accounts and permissions</p>
              </div>

              {adminMessage.text && adminMessage.type === 'error' && (
                <div className="alert alert-error" style={{ margin: '12px 0 0 0' }}>
                  {adminMessage.text}
                </div>
              )}
              {adminMessage.text && adminMessage.type === 'success' && (
                <div className="alert alert-success" style={{ margin: '12px 0 0 0' }}>
                  {adminMessage.text}
                </div>
              )}

              {adminLoading && usersList.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)' }}>
                  Loading users list...
                </div>
              ) : (
                <div className="admin-table-container">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {usersList.map((usr) => {
                        const targetId = usr._id || usr.id;
                        const currentUserId = user?.id || user?._id;
                        return (
                          <tr key={targetId}>
                            <td>{usr.name}</td>
                            <td>{usr.email}</td>
                            <td>
                              <span className="badge">{usr.role}</span>
                            </td>
                            <td>
                              <button
                                onClick={() => handleDeleteUser(targetId, usr.name)}
                                className="btn btn-danger btn-small"
                                disabled={targetId === currentUserId}
                              >
                                Remove
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Card 2: Add User Form */}
            <div className="card glass settings-card animate-fade-in delay-1" style={{ gridColumn: 'span 1' }}>
              <div className="card-header">
                <h3>Add New User</h3>
                <p>Register a new account details directly</p>
              </div>

              <form onSubmit={handleCreateUser} className="settings-form">
                <div className="form-group">
                  <label htmlFor="new-name">Full Name</label>
                  <input
                    type="text"
                    id="new-name"
                    value={newUserName}
                    onChange={(e) => setNewUserName(e.target.value)}
                    disabled={addingUser}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="new-email">Email Address</label>
                  <input
                    type="email"
                    id="new-email"
                    value={newUserEmail}
                    onChange={(e) => setNewUserEmail(e.target.value)}
                    disabled={addingUser}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="new-password">Password</label>
                  <input
                    type="password"
                    id="new-password"
                    value={newUserPassword}
                    onChange={(e) => setNewUserPassword(e.target.value)}
                    disabled={addingUser}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="new-role">System Role</label>
                  <select
                    id="new-role"
                    value={newUserRole}
                    onChange={(e) => setNewUserRole(e.target.value)}
                    disabled={addingUser}
                    style={{
                      width: '100%',
                      padding: '12px',
                      background: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '8px',
                      color: '#fff',
                    }}
                  >
                    <option value="user" style={{ background: '#121212', color: '#fff' }}>User</option>
                    <option value="admin" style={{ background: '#121212', color: '#fff' }}>Admin</option>
                  </select>
                </div>

                <button type="submit" className="btn btn-primary" disabled={addingUser} style={{ marginTop: '8px' }}>
                  {addingUser ? 'Creating...' : 'Register User'}
                </button>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
