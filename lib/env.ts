/**
 * Environment variable validation using Zod
 *
 * This module validates all required environment variables at startup
 * and provides a typed interface for accessing them throughout the app.
 *
 * SECURITY: Environment variables are validated at build/startup time
 * to fail fast with clear error messages if configuration is invalid.
 */

import { z } from 'zod';

/**
 * Schema for server-side environment variables
 */
const serverEnvSchema = z.object({
  // Database
  DATABASE_URL: z.string()
    .url('DATABASE_URL must be a valid URL')
    .refine(
      (url) => url.startsWith('postgresql://') || url.startsWith('postgres://'),
      'DATABASE_URL must be a PostgreSQL connection string'
    ),

  // Authentication
  BETTER_AUTH_SECRET: z.string()
    .min(32, 'BETTER_AUTH_SECRET must be at least 32 characters for security')
    .refine(
      (secret) => secret !== 'your-32-character-minimum-secret-key-here',
      'BETTER_AUTH_SECRET must be changed from the default placeholder value'
    ),

  BETTER_AUTH_URL: z.string()
    .url('BETTER_AUTH_URL must be a valid URL')
    .refine(
      (url) => url.startsWith('http://') || url.startsWith('https://'),
      'BETTER_AUTH_URL must start with http:// or https://'
    ),

  // Node environment
  NODE_ENV: z.enum(['development', 'production', 'test']).optional().default('development'),
});

/**
 * Schema for client-side environment variables (NEXT_PUBLIC_*)
 */
const clientEnvSchema = z.object({
  NEXT_PUBLIC_APP_URL: z.string()
    .url('NEXT_PUBLIC_APP_URL must be a valid URL')
    .optional()
    .default('http://localhost:3000'),
});

/**
 * Combined environment schema
 */
const envSchema = serverEnvSchema.merge(clientEnvSchema);

/**
 * Validate and parse environment variables
 * @throws {ZodError} if validation fails with detailed error messages
 */
function validateEnv() {
  // Only validate server env on server side
  const isServer = typeof window === 'undefined';

  if (isServer) {
    // Server-side: validate all environment variables
    const parsed = envSchema.safeParse({
      DATABASE_URL: process.env.DATABASE_URL,
      BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
      BETTER_AUTH_URL: process.env.BETTER_AUTH_URL,
      NODE_ENV: process.env.NODE_ENV,
      NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    });

    if (!parsed.success) {
      console.error('❌ Invalid environment variables:');
      console.error(JSON.stringify(parsed.error.format(), null, 2));
      throw new Error(
        'Invalid environment variables. Check the error messages above and update your .env.local file.'
      );
    }

    return parsed.data;
  } else {
    // Client-side: only validate public env vars
    const parsed = clientEnvSchema.safeParse({
      NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    });

    if (!parsed.success) {
      console.error('❌ Invalid client environment variables:');
      console.error(JSON.stringify(parsed.error.format(), null, 2));
      throw new Error('Invalid client environment variables.');
    }

    return {
      ...parsed.data,
      // These are not available on client side, but TypeScript needs them
      DATABASE_URL: '',
      BETTER_AUTH_SECRET: '',
      BETTER_AUTH_URL: '',
      NODE_ENV: process.env.NODE_ENV || 'development',
    } as z.infer<typeof envSchema>;
  }
}

/**
 * Validated and typed environment variables
 *
 * Usage:
 * ```ts
 * import { env } from '@/lib/env';
 *
 * // TypeScript knows this is a valid URL string
 * const dbUrl = env.DATABASE_URL;
 * ```
 *
 * SECURITY: This will throw at startup if env vars are invalid or missing
 */
export const env = validateEnv();

/**
 * Type-safe helper to check if we're in development mode
 */
export const isDevelopment = env.NODE_ENV === 'development';

/**
 * Type-safe helper to check if we're in production mode
 */
export const isProduction = env.NODE_ENV === 'production';

/**
 * Type-safe helper to check if we're in test mode
 */
export const isTest = env.NODE_ENV === 'test';

/**
 * Get the base URL for the application
 * Uses BETTER_AUTH_URL on server, NEXT_PUBLIC_APP_URL on client
 */
export function getBaseUrl(): string {
  if (typeof window === 'undefined') {
    // Server-side
    return env.BETTER_AUTH_URL;
  }
  // Client-side
  return env.NEXT_PUBLIC_APP_URL || window.location.origin;
}

/**
 * Export types for use in other modules
 */
export type Env = z.infer<typeof envSchema>;
export type ServerEnv = z.infer<typeof serverEnvSchema>;
export type ClientEnv = z.infer<typeof clientEnvSchema>;
