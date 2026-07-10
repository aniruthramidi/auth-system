const API_URL = 'https://backend-iota-six-59.vercel.app/v1';

// Helper to get tokens from local storage
export const getTokens = () => {
  const tokens = localStorage.getItem('auth_tokens');
  return tokens ? JSON.parse(tokens) : null;
};

// Helper to save tokens
export const setTokens = (tokens) => {
  localStorage.setItem('auth_tokens', JSON.stringify(tokens));
};

// Helper to clear tokens
export const clearTokens = () => {
  localStorage.removeItem('auth_tokens');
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
