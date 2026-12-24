import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  CLIENT_URL: z
    .string()
    .url('CLIENT_URL must be a valid URL')
    .default(
      process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : 'http://localhost:5173'
    ),
  JWT_SECRET: z
    .string()
    .min(32, 'JWT_SECRET must be at least 32 characters long')
    .default('davao-cms-portfolio-demo-jwt-secret-key-2026-secure'),
  JWT_EXPIRES_IN: z.string().min(1).default('15m'),
  COOKIE_NAME: z.string().min(1).default('access_token'),
  DEV_USER_NAME: z.string().min(1).default('Barangay Admin'),
  DEV_USER_USERNAME: z.string().min(1).optional(),
  DEV_USER_PASSWORD: z.string().min(6).optional(),
  DEV_USER_ROLE: z.string().min(1).default('barangay'),
  FIREBASE_PROJECT_ID: z.string().optional(),
  FIREBASE_CLIENT_EMAIL: z.string().optional(),
  FIREBASE_PRIVATE_KEY: z.string().optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment configuration:');
  for (const issue of parsed.error.issues) {
    console.error(`  - ${issue.path.join('.')}: ${issue.message}`);
  }
  process.exit(1);
}

export const env = Object.freeze({
  ...parsed.data,
  isProduction: parsed.data.NODE_ENV === 'production',
});
