import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { z } from 'zod';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../../.env') });

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(5001),
  MONGODB_URI: z.string({
    required_error: 'MONGODB_URI is required',
  }).url('MONGODB_URI must be a valid URL'),
  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'http', 'debug']).default('info'),
  JWT_SECRET: z.string({
    required_error: 'JWT_SECRET is required',
  }).min(10, 'JWT_SECRET should be at least 10 characters long'),
  JWT_REFRESH_SECRET: z.string({
    required_error: 'JWT_REFRESH_SECRET is required',
  }).min(10, 'JWT_REFRESH_SECRET should be at least 10 characters long'),
  JWT_ACCESS_EXPIRATION_MINUTES: z.coerce.number().default(15),
  JWT_REFRESH_EXPIRATION_DAYS: z.coerce.number().default(30),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error('❌ Environment validation failed:');
  console.error(JSON.stringify(parsedEnv.error.format(), null, 2));
  process.exit(1);
}

export const config = parsedEnv.data;
export default config;
