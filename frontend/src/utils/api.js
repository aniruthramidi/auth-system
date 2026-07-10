const API_URL = 'http://localhost:5001/v1';

// Helper to get tokens from local storage safely
export const getTokens = () => {
  try {
    const tokens = localStorage.getItem('auth_tokens');
    return tokens ? JSON.parse(tokens) : null;
  } catch (err) {
    console.error('Error reading auth tokens from localStorage:', err);
    try {
      localStorage.removeItem('auth_tokens');
    } catch (e) {}
    return null;
  }
};

// Helper to save tokens safely
export const setTokens = (tokens) => {
  try {
    localStorage.setItem('auth_tokens', JSON.stringify(tokens));
  } catch (err) {
    console.error('Error saving auth tokens to localStorage:', err);
  }
};

// Helper to clear tokens safely
export const clearTokens = () => {
  try {
    localStorage.removeItem('auth_tokens');
  } catch (err) {
    console.error('Error clearing auth tokens from localStorage:', err);
  }
};

let isRefreshing = false;
let refreshSubscribers = [];

const subscribeTokenRefresh = (cb) => {
  refreshSubscribers.push(cb);
};

const onRefreshed = (token) => {
  refreshSubscribers.forEach((cb) => cb(token));
  refreshSubscribers = [];
};

/**
 * Custom Fetch Client that automatically appends auth headers and handles token refresh on 401
 */
export const apiRequest = async (endpoint, options = {}) => {
  const url = `${API_URL}${endpoint}`;
  
  // Set headers
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  const tokens = getTokens();
  if (tokens?.access?.token) {
    headers['Authorization'] = `Bearer ${tokens.access.token}`;
  }

  const config = {
    ...options,
    headers,
  };

  try {
    let response = await fetch(url, config);

    // If access token is expired (401 Unauthorized)
    if (response.status === 401 && tokens?.refresh?.token) {
      if (!isRefreshing) {
        isRefreshing = true;
        
        try {
          // Attempt to call the token refresh endpoint
          const refreshRes = await fetch(`${API_URL}/auth/refresh-tokens`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refreshToken: tokens.refresh.token }),
          });

          if (refreshRes.ok) {
            const refreshData = await refreshRes.json();
            
            // Save the new token pair
            setTokens(refreshData.tokens);
            isRefreshing = false;
            onRefreshed(refreshData.tokens.access.token);
          } else {
            // Refresh token expired or invalid, trigger logout
            isRefreshing = false;
            clearTokens();
            window.dispatchEvent(new Event('auth_logout'));
            throw new Error('Session expired. Please log in again.');
          }
        } catch (refreshErr) {
          isRefreshing = false;
          clearTokens();
          window.dispatchEvent(new Event('auth_logout'));
          throw refreshErr;
        }
      }

      // If refresh is already in progress, wait for it to complete
      const retryOriginalRequest = new Promise((resolve) => {
        subscribeTokenRefresh((newAccessToken) => {
          config.headers['Authorization'] = `Bearer ${newAccessToken}`;
          resolve(fetch(url, config));
        });
      });

      return await retryOriginalRequest;
    }

    return response;
  } catch (error) {
    console.error('API Request Error:', error);
    throw error;
  }
};
