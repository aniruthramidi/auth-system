import express from 'express';
import userController from '../controllers/user.controller.js';
import auth from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import * as userValidation from '../validations/user.validation.js';

const router = express.Router();

router
  .route('/profile')
  .get(auth(), userController.getProfile)
  .patch(auth(), validate(userValidation.updateProfile), userController.updateProfile);

export default router;
