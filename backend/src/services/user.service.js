import User from '../models/user.model.js';
import ApiError from '../utils/ApiError.js';

/**
 * Create a new user
 * @param {Object} userBody
 * @returns {Promise<User>}
 */
const createUser = async (userBody) => {
  if (await User.isEmailTaken(userBody.email)) {
    throw new ApiError(400, 'Email is already taken');
  }
  return User.create(userBody);
};

/**
 * Get user by ID
 * @param {ObjectId} id
 * @returns {Promise<User>}
 */
const getUserById = async (id) => {
  const user = await User.findById(id);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }
  return user;
};

/**
 * Get user by email
 * @param {string} email
 * @returns {Promise<User>}
 */
const getUserByEmail = async (email) => {
  return User.findOne({ email });
};

/**
 * Update user details by ID
 * @param {ObjectId} userId
 * @param {Object} updateBody
 * @returns {Promise<User>}
 */
const updateUserById = async (userId, updateBody) => {
  const user = await getUserById(userId);

  if (updateBody.email && (await User.isEmailTaken(updateBody.email, userId))) {
    throw new ApiError(400, 'Email is already taken');
  }

  Object.assign(user, updateBody);
  await user.save();
  return user;
};

/**
 * Query for all users
 * @param {Object} filter - Mongoose filter query
 * @returns {Promise<User[]>}
 */
const queryUsers = async (filter = {}) => {
  return User.find(filter).sort({ createdAt: -1 });
};

/**
 * Delete user by ID
 * @param {ObjectId} userId
 * @returns {Promise<User>}
 */
const deleteUserById = async (userId) => {
  const user = await getUserById(userId);
  await user.deleteOne();
  return user;
};

export default {
  createUser,
  getUserById,
  getUserByEmail,
  updateUserById,
  queryUsers,
  deleteUserById,
};
