import express from 'express';
import userController from '../controllers/user.controller.js';
import auth from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import * as userValidation from '../validations/user.validation.js';

const router = express.Router();

router
  .route('/')
  .get(auth('admin'), userController.getUsers)
  .post(auth('admin'), validate(userValidation.createUser), userController.createUser);

router
  .route('/profile')
  .get(auth(), userController.getProfile)
  .patch(auth(), validate(userValidation.updateProfile), userController.updateProfile);

router
  .route('/:userId')
  .delete(auth('admin'), validate(userValidation.deleteUser), userController.deleteUser);

export default router;
