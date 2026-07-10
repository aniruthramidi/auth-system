import logger from './config/logger.js';

const BASE_URL = 'http://localhost:5001/v1';

const testAPI = async () => {
  logger.info('🧪 Starting automated API integration tests against local backend...');

  const testUser = {
    name: `Test User ${Math.floor(Math.random() * 1000)}`,
    email: `test-${Math.floor(Math.random() * 10000)}@example.com`,
    password: 'password123',
  };

  let accessToken = '';
  let refreshToken = '';

  try {
    // 1. Health check
    logger.info('Running health check...');
    const healthRes = await fetch(`${BASE_URL}/health`);
    if (!healthRes.ok) throw new Error('Health check failed');
    const healthData = await healthRes.json();
    logger.info(`🟢 Health status: ${healthData.status}, Database: ${healthData.services.database}`);

    // 2. Register
    logger.info(`Registering user: ${testUser.name} (${testUser.email})...`);
    const registerRes = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testUser),
    });

    const registerData = await registerRes.json();
    if (!registerRes.ok) {
      throw new Error(`Registration failed: ${JSON.stringify(registerData)}`);
    }
    
    accessToken = registerData.tokens.access.token;
    refreshToken = registerData.tokens.refresh.token;
    logger.info('🟢 Registration successful! Tokens generated.');

    // 3. Get Profile (with JWT token)
    logger.info('Fetching user profile using Access Token...');
    const profileRes = await fetch(`${BASE_URL}/users/profile`, {
      headers: { 'Authorization': `Bearer ${accessToken}` },
    });

    const profileData = await profileRes.json();
    if (!profileRes.ok) {
      throw new Error(`Fetch profile failed: ${JSON.stringify(profileData)}`);
    }
    logger.info(`🟢 Profile retrieved. ID: ${profileData.user.id}, Name: ${profileData.user.name}`);

    // 4. Update Profile
    const updatedName = `${testUser.name} Updated`;
    logger.info(`Updating profile name to: ${updatedName}...`);
    const updateRes = await fetch(`${BASE_URL}/users/profile`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ name: updatedName }),
    });

    const updateData = await updateRes.json();
    if (!updateRes.ok) {
      throw new Error(`Profile update failed: ${JSON.stringify(updateData)}`);
    }
    logger.info(`🟢 Profile update successful! New name: ${updateData.user.name}`);

    // 5. Rotate tokens using Refresh Token
    logger.info('Testing Token Rotation (Refresh Token)...');
    const refreshRes = await fetch(`${BASE_URL}/auth/refresh-tokens`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });

    const refreshData = await refreshRes.json();
    if (!refreshRes.ok) {
      throw new Error(`Token refresh failed: ${JSON.stringify(refreshData)}`);
    }
    
    const newAccessToken = refreshData.tokens.access.token;
    const newRefreshToken = refreshData.tokens.refresh.token;
    logger.info('🟢 Token rotation successful! New access token generated.');

    // 6. Access profile with new token
    logger.info('Fetching profile using newly rotated Access Token...');
    const newProfileRes = await fetch(`${BASE_URL}/users/profile`, {
      headers: { 'Authorization': `Bearer ${newAccessToken}` },
    });
    const newProfileData = await newProfileRes.json();
    if (!newProfileRes.ok) {
      throw new Error(`Fetch profile with new token failed: ${JSON.stringify(newProfileData)}`);
    }
    logger.info(`🟢 Profile retrieved successfully with new token. Name: ${newProfileData.user.name}`);

    // 7. Logout
    logger.info('Logging out user (invalidating refresh token)...');
    const logoutRes = await fetch(`${BASE_URL}/auth/logout`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: newRefreshToken }),
    });

    if (!logoutRes.ok) {
      const logoutData = await logoutRes.json();
      throw new Error(`Logout failed: ${JSON.stringify(logoutData)}`);
    }
    logger.info('🟢 Logout successful! Session cleared.');

    // 8. Try to refresh again with the logged-out refresh token (should fail)
    logger.info('Attempting to use logged-out refresh token (should return 401)...');
    const failRefreshRes = await fetch(`${BASE_URL}/auth/refresh-tokens`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: newRefreshToken }),
    });
    
    if (failRefreshRes.status === 401) {
      logger.info('🟢 Token rotation correctly rejected (401 Unauthorized) for invalidated token.');
    } else {
      throw new Error(`Security validation failure: expected 401, got ${failRefreshRes.status}`);
    }

    logger.info('🎉 ALL API INTEGRATION TESTS PASSED SUCCESSFULLY! 🎉');
  } catch (error) {
    logger.error(`❌ Integration test failed: ${error.message}`);
    process.exit(1);
  }
};

testAPI();
