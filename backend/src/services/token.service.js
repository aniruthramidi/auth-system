import jwt from 'jsonwebtoken';
import config from '../config/environment.js';
import Token from '../models/token.model.js';
import ApiError from '../utils/ApiError.js';

/**
 * Generate a JWT
 * @param {ObjectId} userId - Subject of JWT
 * @param {Date} expires - Token expiration timestamp
 * @param {string} type - Token type
 * @param {string} [secret] - JWT signing secret
 * @returns {string}
 */
const generateToken = (userId, expires, type, secret = config.JWT_SECRET) => {
  const payload = {
    sub: userId,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(expires.getTime() / 1000),
    type,
  };
  return jwt.sign(payload, secret);
};

/**
 * Persist refresh token metadata to database
 * @param {string} token
 * @param {ObjectId} userId
 * @param {Date} expires
 * @param {string} type
 * @param {boolean} [blacklisted]
 * @returns {Promise<Token>}
 */
const saveToken = async (token, userId, expires, type, blacklisted = false) => {
  const tokenDoc = await Token.create({
    token,
    user: userId,
    expires,
    type,
    blacklisted,
  });
  return tokenDoc;
};

/**
 * Verify a refresh token matches active database records
 * @param {string} token
 * @param {string} type
 * @returns {Promise<Token>}
 */
const verifyToken = async (token, type) => {
  let payload;
  try {
    payload = jwt.verify(token, config.JWT_REFRESH_SECRET);
  } catch (error) {
    throw new ApiError(401, 'Invalid refresh token signature');
  }

  const tokenDoc = await Token.findOne({
    token,
    type,
    user: payload.sub,
    blacklisted: false,
  });

  if (!tokenDoc) {
    throw new ApiError(401, 'Refresh token not active or blacklisted');
  }

  // Ensure database-level expiration check (in case cron cleaner didn't run)
  if (tokenDoc.expires < new Date()) {
    await tokenDoc.deleteOne();
    throw new ApiError(401, 'Refresh token has expired');
  }

  return tokenDoc;
};

/**
 * Generate Access and Refresh JWTs for user session
 * @param {User} user
 * @returns {Promise<Object>} Object containing access & refresh tokens
 */
const generateAuthTokens = async (user) => {
  const accessTokenExpires = new Date(Date.now() + config.JWT_ACCESS_EXPIRATION_MINUTES * 60 * 1000);
  const accessToken = generateToken(user.id, accessTokenExpires, 'access');

  const refreshTokenExpires = new Date(Date.now() + config.JWT_REFRESH_EXPIRATION_DAYS * 24 * 60 * 60 * 1000);
  const refreshToken = generateToken(user.id, refreshTokenExpires, 'refresh', config.JWT_REFRESH_SECRET);
  
  await saveToken(refreshToken, user.id, refreshTokenExpires, 'refresh');

  return {
    access: {
      token: accessToken,
      expires: accessTokenExpires,
    },
    refresh: {
      token: refreshToken,
      expires: refreshTokenExpires,
    },
  };
};

export default {
  generateToken,
  saveToken,
  verifyToken,
  generateAuthTokens,
};
