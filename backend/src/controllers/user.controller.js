import userService from '../services/user.service.js';
import catchAsync from '../utils/catchAsync.js';

const getProfile = catchAsync(async (req, res) => {
  res.status(200).send({
    success: true,
    user: req.user,
  });
});

const updateProfile = catchAsync(async (req, res) => {
  const user = await userService.updateUserById(req.user.id, req.body);
  res.status(200).send({
    success: true,
    user,
  });
});

const getUsers = catchAsync(async (req, res) => {
  const users = await userService.queryUsers();
  res.status(200).send({
    success: true,
    users,
  });
});

const createUser = catchAsync(async (req, res) => {
  const user = await userService.createUser(req.body);
  res.status(201).send({
    success: true,
    user,
  });
});

const deleteUser = catchAsync(async (req, res) => {
  await userService.deleteUserById(req.params.userId);
  res.status(200).send({
    success: true,
    message: 'User deleted successfully',
  });
});

export default {
  getProfile,
  updateProfile,
  getUsers,
  createUser,
  deleteUser,
};
