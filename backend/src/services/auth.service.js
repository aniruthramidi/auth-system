import Token from '../models/token.model.js';
import tokenService from './token.service.js';
import userService from './user.service.js';
import ApiError from '../utils/ApiError.js';

/**
 * Login user using email and password
 * @param {string} email
 * @param {string} password
 * @returns {Promise<User>}
 */
const loginUserWithEmailAndPassword = async (email, password) => {
  const user = await userService.getUserByEmail(email);
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Incorrect email or password');
  }
  return user;
};

/**
 * Logout user by deleting their refresh token from DB
 * @param {string} refreshToken
 */
const logout = async (refreshToken) => {
  const tokenDoc = await Token.findOne({
    token: refreshToken,
    type: 'refresh',
    blacklisted: false,
  });

  if (!tokenDoc) {
    throw new ApiError(404, 'Refresh token not found');
  }

  await tokenDoc.deleteOne();
};

/**
 * Rotate refresh tokens and generate a new access token
 * @param {string} refreshToken
 * @returns {Promise<Object>} new auth token set
 */
const refreshAuth = async (refreshToken) => {
  const refreshTokenDoc = await tokenService.verifyToken(refreshToken, 'refresh');
  const user = await userService.getUserById(refreshTokenDoc.user);
  
  if (!user) {
    throw new ApiError(401, 'User no longer exists');
  }

  // Delete the old refresh token (forces rotation)
  await refreshTokenDoc.deleteOne();

  // Generate new access and refresh tokens
  return tokenService.generateAuthTokens(user);
};

export default {
  loginUserWithEmailAndPassword,
  logout,
  refreshAuth,
};
