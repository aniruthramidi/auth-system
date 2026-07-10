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

export default {
  getProfile,
  updateProfile,
};
