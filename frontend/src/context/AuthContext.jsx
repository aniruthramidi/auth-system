import React, { createContext, useState, useEffect, useContext } from 'react';
import { apiRequest, getTokens, setTokens, clearTokens } from '../utils/api.js';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Initialize and check for existing session
  const checkAuth = async () => {
    const tokens = getTokens();
    if (tokens?.access?.token) {
      try {
        const response = await apiRequest('/users/profile');
        if (response.ok) {
          const data = await response.json();
          setUser(data.user);
        } else {
          clearTokens();
          setUser(null);
        }
      } catch (err) {
        console.error('Initial checkAuth failed:', err);
        clearTokens();
        setUser(null);
      }
    } else {
      setUser(null);
    }
    setLoading(false);
  };

  useEffect(() => {
    checkAuth();

    // Listen for global logout events triggered by API client when refresh expires
    const handleGlobalLogout = () => {
      setUser(null);
      setError('Your session has expired. Please login again.');
    };

    window.addEventListener('auth_logout', handleGlobalLogout);
    return () => window.removeEventListener('auth_logout', handleGlobalLogout);
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('https://backend-iota-six-59.vercel.app/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error?.message || 'Login failed');
      }

      setTokens(data.tokens);
      setUser(data.user);
      return { success: true };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('https://backend-iota-six-59.vercel.app/v1/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error?.message || 'Registration failed');
      }

      setTokens(data.tokens);
      setUser(data.user);
      return { success: true };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    const tokens = getTokens();
    if (tokens?.refresh?.token) {
      try {
        await fetch('https://backend-iota-six-59.vercel.app/v1/auth/logout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken: tokens.refresh.token }),
        });
      } catch (err) {
        console.error('Logout API call failed:', err);
      }
    }
    clearTokens();
    setUser(null);
    setError(null);
    setLoading(false);
  };

  const updateProfile = async (profileData) => {
    setError(null);
    try {
      const response = await apiRequest('/users/profile', {
        method: 'PATCH',
        body: JSON.stringify(profileData),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error?.message || 'Profile update failed');
      }

      setUser(data.user);
      return { success: true };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        setError,
        login,
        register,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
