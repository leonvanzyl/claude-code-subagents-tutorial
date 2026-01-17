import { auth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

/**
 * Better Auth API route handler
 * Handles all /api/auth/* requests
 *
 * Endpoints created:
 * - POST /api/auth/sign-in/email - Email sign in
 * - POST /api/auth/sign-up/email - Email sign up
 * - POST /api/auth/sign-out - Sign out
 * - GET  /api/auth/session - Get current session
 * - POST /api/auth/forgot-password - Request password reset
 * - POST /api/auth/reset-password - Reset password with token
 * - POST /api/auth/verify-email - Verify email address
 */
export const { GET, POST } = toNextJsHandler(auth.handler);
