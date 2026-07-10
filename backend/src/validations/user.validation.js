import { z } from 'zod';

const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, {
  message: 'Invalid Mongo ID format',
});

export const updateProfile = {
  body: z.object({
    name: z.string().min(2, 'Name must be at least 2 characters').max(50).optional(),
    email: z.string().email('Invalid email address').optional(),
  }).refine(data => Object.keys(data).length > 0, {
    message: 'Must provide at least one field to update',
  }),
};

export const createUser = {
  body: z.object({
    name: z.string({ required_error: 'Name is required' }).min(2).max(50),
    email: z.string({ required_error: 'Email is required' }).email('Invalid email address'),
    password: z.string({ required_error: 'Password is required' }).min(8, 'Password must be at least 8 characters'),
    role: z.enum(['user', 'admin']).default('user'),
  }),
};

export const deleteUser = {
  params: z.object({
    userId: objectIdSchema,
  }),
};
