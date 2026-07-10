import { z } from 'zod';

export const register = {
  body: z.object({
    email: z.string({ required_error: 'Email is required' }).email('Invalid email address'),
    password: z.string({ required_error: 'Password is required' }).min(8, 'Password must be at least 8 characters'),
    name: z.string({ required_error: 'Name is required' }).min(2, 'Name must be at least 2 characters').max(50),
  }),
};

export const login = {
  body: z.object({
    email: z.string({ required_error: 'Email is required' }).email('Invalid email address'),
    password: z.string({ required_error: 'Password is required' }),
  }),
};

export const logout = {
  body: z.object({
    refreshToken: z.string({ required_error: 'Refresh token is required' }),
  }),
};

export const refreshTokens = {
  body: z.object({
    refreshToken: z.string({ required_error: 'Refresh token is required' }),
  }),
};
