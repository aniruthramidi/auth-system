import { z } from 'zod';

export const updateProfile = {
  body: z.object({
    name: z.string().min(2, 'Name must be at least 2 characters').max(50).optional(),
    email: z.string().email('Invalid email address').optional(),
  }).refine(data => Object.keys(data).length > 0, {
    message: 'Must provide at least one field to update',
  }),
};
