import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { db } from "@/db";
import * as schema from "@/db/schema";
import { env, getBaseUrl } from "./env";

/**
 * Better Auth server configuration
 * This is the main authentication configuration used server-side
 */
export const auth = betterAuth({
  // Database adapter - connects to Drizzle ORM
  database: drizzleAdapter(db, {
    provider: "pg", // PostgreSQL
    schema: {
      // Map our schema tables to Better Auth
      user: schema.user,
      session: schema.session,
      account: schema.account,
      verification: schema.verification,
    },
  }),

  // Email and password authentication
  emailAndPassword: {
    enabled: true,
    // Minimum password length
    minPasswordLength: 8,
    // Maximum password length
    maxPasswordLength: 128,
    // Require email verification (set to true for production)
    requireEmailVerification: false,
  },

  // Session configuration
  session: {
    // Session expires after 7 days of inactivity
    expiresIn: 60 * 60 * 24 * 7, // 7 days in seconds
    // Update session expiry on each request
    updateAge: 60 * 60 * 24, // Update every 24 hours
    // Cookie settings
    cookieCache: {
      enabled: true,
      maxAge: 60 * 5, // Cache for 5 minutes
    },
  },

  // Security settings
  rateLimit: {
    // Rate limit configuration
    window: 60, // 1 minute window
    max: 10, // Max 10 requests per window
  },

  // Plugins
  plugins: [
    // Next.js cookie handling
    nextCookies(),
  ],

  // Secret key for signing tokens (validated via env.ts)
  secret: env.BETTER_AUTH_SECRET,

  // Trusted origins (for CORS)
  // SECURITY: Only allow requests from your application's domain
  // Never use wildcards or overly permissive patterns in production
  trustedOrigins: [getBaseUrl()],
});

// Export auth type for client
export type Auth = typeof auth;
