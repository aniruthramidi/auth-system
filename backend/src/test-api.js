import mongoose from 'mongoose';
import config from './config/environment.js';
import User from './models/user.model.js';
import logger from './config/logger.js';

const BASE_URL = 'http://localhost:5001/v1';

const testAPI = async () => {
  logger.info('🧪 Starting automated full-stack API integration tests against local backend...');

  const testUser = {
    name: `Test User ${Math.floor(Math.random() * 1000)}`,
    email: `test-${Math.floor(Math.random() * 10000)}@example.com`,
    password: 'password123',
  };

  let accessToken = '';
  let refreshToken = '';
  let createdUserId = '';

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
    createdUserId = registerData.user.id || registerData.user._id;
    logger.info('🟢 Registration successful! Tokens generated.');

    // 3. Test RBAC - Standard user attempts to load admin endpoints (should return 403)
    logger.info('Testing Security Guard: Requesting all users list as a standard user...');
    const listResBlocked = await fetch(`${BASE_URL}/users`, {
      headers: { 'Authorization': `Bearer ${accessToken}` },
    });
    if (listResBlocked.status === 403) {
      logger.info('🟢 Security check passed! standard user correctly blocked with 403 Forbidden.');
    } else {
      throw new Error(`Security validation failure: standard user got access with status ${listResBlocked.status}`);
    }

    // 4. Elevate User to Admin in Database
    logger.info('Connecting to database to elevate user role to admin...');
    await mongoose.connect(config.MONGODB_URI);
    await User.findByIdAndUpdate(createdUserId, { role: 'admin' });
    logger.info('🟢 Role elevated to "admin" successfully.');

    // 5. Test Admin access - Fetch users list (should return 200)
    logger.info('Fetching users list with elevated Admin credentials...');
    const listResAllowed = await fetch(`${BASE_URL}/users`, {
      headers: { 'Authorization': `Bearer ${accessToken}` },
    });
    if (!listResAllowed.ok) {
      const errData = await listResAllowed.json();
      throw new Error(`Failed to list users as Admin: ${JSON.stringify(errData)}`);
    }
    const listData = await listResAllowed.json();
    logger.info(`🟢 Admin access granted. Total users: ${listData.users.length}`);

    // 6. Test Admin user creation (POST /users)
    const adminCreatedUser = {
      name: 'Admin Added User',
      email: `admin-added-${Math.floor(Math.random() * 10000)}@example.com`,
      password: 'password123',
      role: 'user',
    };
    logger.info(`Admin creating new user record: ${adminCreatedUser.email}...`);
    const createUserRes = await fetch(`${BASE_URL}/users`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`
      },
      body: JSON.stringify(adminCreatedUser),
    });

    const createUserData = await createUserRes.json();
    if (createUserRes.status !== 201) {
      throw new Error(`Admin user creation failed: ${JSON.stringify(createUserData)}`);
    }
    const newUserId = createUserData.user.id || createUserData.user._id;
    logger.info(`🟢 Admin created user successfully. ID: ${newUserId}`);

    // 7. Test Admin user deletion (DELETE /users/:userId)
    logger.info(`Admin removing user record: ${newUserId}...`);
    const deleteUserRes = await fetch(`${BASE_URL}/users/${newUserId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${accessToken}` },
    });
    if (!deleteUserRes.ok) {
      const deleteErr = await deleteUserRes.json();
      throw new Error(`Admin deletion failed: ${JSON.stringify(deleteErr)}`);
    }
    logger.info('🟢 Admin user removal successful.');

    // 8. Rotate tokens using Refresh Token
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

    // 9. Logout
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

    logger.info('🎉 ALL ADMIN API & RBAC SECURITY INTEGRATION TESTS PASSED SUCCESSFULLY! 🎉');
  } catch (error) {
    logger.error(`❌ Integration test failed: ${error.message}`);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
  }
};

testAPI();
