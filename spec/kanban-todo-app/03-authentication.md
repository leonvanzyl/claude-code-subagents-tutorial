# Phase 2: Authentication (Better Auth)

## Overview

This document covers the complete Better Auth setup for email/password authentication. Better Auth is a modern, type-safe authentication library designed for Next.js.

---

## Task 2.4: Better Auth Server Configuration

### Create `lib/auth.ts`

```typescript
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { db } from "@/db";
import * as schema from "@/db/schema";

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

  // Trusted origins (for CORS)
  trustedOrigins: [
    process.env.BETTER_AUTH_URL || "http://localhost:3000",
  ],
});

// Export auth type for client
export type Auth = typeof auth;
```

---

## Task 2.5: Better Auth Client Configuration

### Create `lib/auth-client.ts`

```typescript
import { createAuthClient } from "better-auth/react";

/**
 * Better Auth client configuration
 * Used in React components for authentication
 */
export const authClient = createAuthClient({
  // Base URL for auth API
  baseURL: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
});

/**
 * Export commonly used hooks and utilities
 */
export const {
  // Session hook - get current session
  useSession,
  // Sign in function
  signIn,
  // Sign up function
  signUp,
  // Sign out function
  signOut,
  // Get session (non-hook version)
  getSession,
} = authClient;

/**
 * Type exports for use in components
 */
export type Session = typeof authClient.$Infer.Session;
export type User = Session["user"];
```

### Add to `.env.local`

```env
# Add this for client-side URL access
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## Task 2.6: Auth API Route Handler

### Create `app/api/auth/[...all]/route.ts`

```typescript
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
```

---

## Task 2.7: Sign In Page

### Create `app/(auth)/sign-in/page.tsx`

```typescript
import { SignInForm } from "@/components/auth/SignInForm";
import Link from "next/link";

export const metadata = {
  title: "Sign In - Kanban Todo",
  description: "Sign in to your account",
};

export default function SignInPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="card-brutal w-full max-w-md">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="mb-2 text-3xl font-black uppercase tracking-tight">
            Welcome Back
          </h1>
          <p className="text-foreground/70">
            Sign in to access your todos
          </p>
        </div>

        {/* Form */}
        <SignInForm />

        {/* Footer */}
        <div className="mt-6 text-center">
          <p className="text-sm">
            Don't have an account?{" "}
            <Link href="/sign-up" className="link-brutal">
              Sign up
            </Link>
          </p>
        </div>

        {/* Guest option */}
        <div className="mt-4 border-t-3 border-foreground pt-4 text-center">
          <p className="text-sm text-foreground/70">
            Or continue without an account
          </p>
          <Link
            href="/board"
            className="mt-2 inline-block text-sm font-bold uppercase text-secondary hover:underline"
          >
            Use as Guest →
          </Link>
        </div>
      </div>
    </div>
  );
}
```

### Create `components/auth/SignInForm.tsx`

```typescript
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "@/lib/auth-client";

interface FormState {
  email: string;
  password: string;
  error: string | null;
  loading: boolean;
}

export function SignInForm() {
  const router = useRouter();
  const [state, setState] = useState<FormState>({
    email: "",
    password: "",
    error: null,
    loading: false,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState((s) => ({ ...s, error: null, loading: true }));

    try {
      const result = await signIn.email({
        email: state.email,
        password: state.password,
      });

      if (result.error) {
        setState((s) => ({
          ...s,
          error: result.error.message || "Sign in failed",
          loading: false,
        }));
        return;
      }

      // Success - redirect to board
      router.push("/board");
      router.refresh();
    } catch (error) {
      setState((s) => ({
        ...s,
        error: "An unexpected error occurred",
        loading: false,
      }));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Error display */}
      {state.error && (
        <div className="border-3 border-primary bg-primary/10 p-3 text-sm font-bold text-primary">
          {state.error}
        </div>
      )}

      {/* Email field */}
      <div>
        <label
          htmlFor="email"
          className="mb-2 block text-sm font-bold uppercase"
        >
          Email
        </label>
        <input
          id="email"
          type="email"
          value={state.email}
          onChange={(e) => setState((s) => ({ ...s, email: e.target.value }))}
          required
          autoComplete="email"
          className="w-full border-3 border-foreground bg-background p-3 font-mono text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-accent-yellow"
          placeholder="you@example.com"
        />
      </div>

      {/* Password field */}
      <div>
        <label
          htmlFor="password"
          className="mb-2 block text-sm font-bold uppercase"
        >
          Password
        </label>
        <input
          id="password"
          type="password"
          value={state.password}
          onChange={(e) =>
            setState((s) => ({ ...s, password: e.target.value }))
          }
          required
          autoComplete="current-password"
          minLength={8}
          className="w-full border-3 border-foreground bg-background p-3 font-mono text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-accent-yellow"
          placeholder="••••••••"
        />
      </div>

      {/* Submit button */}
      <button
        type="submit"
        disabled={state.loading}
        className="btn-brutal w-full disabled:cursor-not-allowed disabled:opacity-50"
      >
        {state.loading ? "Signing in..." : "Sign In"}
      </button>
    </form>
  );
}
```

---

## Task 2.8: Sign Up Page

### Create `app/(auth)/sign-up/page.tsx`

```typescript
import { SignUpForm } from "@/components/auth/SignUpForm";
import Link from "next/link";

export const metadata = {
  title: "Sign Up - Kanban Todo",
  description: "Create a new account",
};

export default function SignUpPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="card-brutal w-full max-w-md">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="mb-2 text-3xl font-black uppercase tracking-tight">
            Create Account
          </h1>
          <p className="text-foreground/70">
            Sign up to sync your todos across devices
          </p>
        </div>

        {/* Form */}
        <SignUpForm />

        {/* Footer */}
        <div className="mt-6 text-center">
          <p className="text-sm">
            Already have an account?{" "}
            <Link href="/sign-in" className="link-brutal">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
```

### Create `components/auth/SignUpForm.tsx`

```typescript
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signUp } from "@/lib/auth-client";

interface FormState {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  error: string | null;
  loading: boolean;
}

export function SignUpForm() {
  const router = useRouter();
  const [state, setState] = useState<FormState>({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    error: null,
    loading: false,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState((s) => ({ ...s, error: null, loading: true }));

    // Validate passwords match
    if (state.password !== state.confirmPassword) {
      setState((s) => ({
        ...s,
        error: "Passwords do not match",
        loading: false,
      }));
      return;
    }

    // Validate password strength
    if (state.password.length < 8) {
      setState((s) => ({
        ...s,
        error: "Password must be at least 8 characters",
        loading: false,
      }));
      return;
    }

    try {
      const result = await signUp.email({
        name: state.name,
        email: state.email,
        password: state.password,
      });

      if (result.error) {
        setState((s) => ({
          ...s,
          error: result.error.message || "Sign up failed",
          loading: false,
        }));
        return;
      }

      // Success - redirect to board
      // The SyncProvider will handle localStorage sync
      router.push("/board");
      router.refresh();
    } catch (error) {
      setState((s) => ({
        ...s,
        error: "An unexpected error occurred",
        loading: false,
      }));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Error display */}
      {state.error && (
        <div className="border-3 border-primary bg-primary/10 p-3 text-sm font-bold text-primary">
          {state.error}
        </div>
      )}

      {/* Name field */}
      <div>
        <label
          htmlFor="name"
          className="mb-2 block text-sm font-bold uppercase"
        >
          Name
        </label>
        <input
          id="name"
          type="text"
          value={state.name}
          onChange={(e) => setState((s) => ({ ...s, name: e.target.value }))}
          required
          autoComplete="name"
          className="w-full border-3 border-foreground bg-background p-3 font-mono text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-accent-yellow"
          placeholder="Your name"
        />
      </div>

      {/* Email field */}
      <div>
        <label
          htmlFor="email"
          className="mb-2 block text-sm font-bold uppercase"
        >
          Email
        </label>
        <input
          id="email"
          type="email"
          value={state.email}
          onChange={(e) => setState((s) => ({ ...s, email: e.target.value }))}
          required
          autoComplete="email"
          className="w-full border-3 border-foreground bg-background p-3 font-mono text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-accent-yellow"
          placeholder="you@example.com"
        />
      </div>

      {/* Password field */}
      <div>
        <label
          htmlFor="password"
          className="mb-2 block text-sm font-bold uppercase"
        >
          Password
        </label>
        <input
          id="password"
          type="password"
          value={state.password}
          onChange={(e) =>
            setState((s) => ({ ...s, password: e.target.value }))
          }
          required
          autoComplete="new-password"
          minLength={8}
          className="w-full border-3 border-foreground bg-background p-3 font-mono text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-accent-yellow"
          placeholder="••••••••"
        />
        <p className="mt-1 text-xs text-foreground/50">
          Minimum 8 characters
        </p>
      </div>

      {/* Confirm password field */}
      <div>
        <label
          htmlFor="confirmPassword"
          className="mb-2 block text-sm font-bold uppercase"
        >
          Confirm Password
        </label>
        <input
          id="confirmPassword"
          type="password"
          value={state.confirmPassword}
          onChange={(e) =>
            setState((s) => ({ ...s, confirmPassword: e.target.value }))
          }
          required
          autoComplete="new-password"
          minLength={8}
          className="w-full border-3 border-foreground bg-background p-3 font-mono text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-accent-yellow"
          placeholder="••••••••"
        />
      </div>

      {/* Submit button */}
      <button
        type="submit"
        disabled={state.loading}
        className="btn-brutal w-full disabled:cursor-not-allowed disabled:opacity-50"
      >
        {state.loading ? "Creating account..." : "Create Account"}
      </button>

      {/* Terms notice */}
      <p className="text-center text-xs text-foreground/50">
        By signing up, you agree to our terms of service and privacy policy.
      </p>
    </form>
  );
}
```

---

## Task 2.9: User Menu Component

### Create `components/auth/UserMenu.tsx`

```typescript
"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "@/lib/auth-client";
import Link from "next/link";

export function UserMenu() {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Close menu on escape
  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, []);

  const handleSignOut = async () => {
    await signOut();
    setIsOpen(false);
    router.push("/");
    router.refresh();
  };

  // Loading state
  if (isPending) {
    return (
      <div className="h-10 w-10 animate-pulse border-3 border-foreground bg-foreground/10" />
    );
  }

  // Not authenticated - show sign in link
  if (!session?.user) {
    return (
      <Link
        href="/sign-in"
        className="btn-brutal btn-brutal-secondary px-4 py-2 text-sm"
      >
        Sign In
      </Link>
    );
  }

  // Authenticated - show user menu
  return (
    <div className="relative" ref={menuRef}>
      {/* Avatar button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex h-10 w-10 items-center justify-center border-3 border-foreground bg-accent-purple font-bold uppercase text-foreground shadow-brutal transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none focus:outline-none focus:ring-2 focus:ring-accent-yellow focus:ring-offset-2"
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        {session.user.name?.[0] || session.user.email?.[0] || "?"}
      </button>

      {/* Dropdown menu */}
      {isOpen && (
        <div className="absolute right-0 top-full z-50 mt-2 w-64 border-3 border-foreground bg-background shadow-brutal">
          {/* User info */}
          <div className="border-b-3 border-foreground p-4">
            <p className="font-bold">{session.user.name || "User"}</p>
            <p className="text-sm text-foreground/70">{session.user.email}</p>
          </div>

          {/* Menu items */}
          <div className="p-2">
            <button
              onClick={handleSignOut}
              className="w-full p-2 text-left font-bold uppercase text-primary hover:bg-primary/10"
            >
              Sign Out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
```

---

## Auth Session Helper (Server-Side)

### Create `lib/auth-helpers.ts`

```typescript
import { headers } from "next/headers";
import { auth } from "@/lib/auth";

/**
 * Get the current session on the server
 * Use this in Server Components and Server Actions
 */
export async function getServerSession() {
  return auth.api.getSession({
    headers: await headers(),
  });
}

/**
 * Require authentication - throws redirect if not authenticated
 * Use at the top of protected pages/routes
 */
export async function requireAuth() {
  const session = await getServerSession();
  if (!session) {
    throw new Error("Authentication required");
  }
  return session;
}

/**
 * Check if user is authenticated without throwing
 */
export async function isAuthenticated() {
  const session = await getServerSession();
  return !!session?.user;
}
```

---

## Authentication Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                      SIGN UP FLOW                                │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  1. User fills SignUpForm                                        │
│         │                                                         │
│         ▼                                                         │
│  2. Client calls signUp.email()                                  │
│         │                                                         │
│         ▼                                                         │
│  3. POST /api/auth/sign-up/email                                 │
│         │                                                         │
│         ▼                                                         │
│  4. Better Auth:                                                  │
│     - Validates email format                                     │
│     - Checks if email exists                                     │
│     - Hashes password                                            │
│     - Creates user record                                        │
│     - Creates session                                            │
│     - Sets session cookie                                        │
│         │                                                         │
│         ▼                                                         │
│  5. Client receives success                                      │
│         │                                                         │
│         ▼                                                         │
│  6. SyncProvider triggers                                        │
│     - Reads localStorage todos                                   │
│     - Calls syncTodosAction                                      │
│     - Clears localStorage                                        │
│         │                                                         │
│         ▼                                                         │
│  7. Redirect to /board                                           │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                      SIGN IN FLOW                                │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  1. User fills SignInForm                                        │
│         │                                                         │
│         ▼                                                         │
│  2. Client calls signIn.email()                                  │
│         │                                                         │
│         ▼                                                         │
│  3. POST /api/auth/sign-in/email                                 │
│         │                                                         │
│         ▼                                                         │
│  4. Better Auth:                                                  │
│     - Finds user by email                                        │
│     - Verifies password hash                                     │
│     - Creates new session                                        │
│     - Sets session cookie                                        │
│         │                                                         │
│         ▼                                                         │
│  5. Client receives success                                      │
│         │                                                         │
│         ▼                                                         │
│  6. SyncProvider triggers (same as sign up)                      │
│         │                                                         │
│         ▼                                                         │
│  7. Redirect to /board                                           │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                      SIGN OUT FLOW                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  1. User clicks "Sign Out" in UserMenu                           │
│         │                                                         │
│         ▼                                                         │
│  2. Client calls signOut()                                       │
│         │                                                         │
│         ▼                                                         │
│  3. POST /api/auth/sign-out                                      │
│         │                                                         │
│         ▼                                                         │
│  4. Better Auth:                                                  │
│     - Invalidates session in database                            │
│     - Clears session cookie                                      │
│         │                                                         │
│         ▼                                                         │
│  5. Client redirects to /                                        │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
```

---

## Verification Checklist

- [ ] `lib/auth.ts` created with email/password enabled
- [ ] `lib/auth-client.ts` created with hooks exported
- [ ] `app/api/auth/[...all]/route.ts` created
- [ ] Sign in page renders at `/sign-in`
- [ ] Sign up page renders at `/sign-up`
- [ ] Can create new account
- [ ] Can sign in with created account
- [ ] Session persists after refresh
- [ ] Can sign out
- [ ] UserMenu shows correct state (signed in/out)

---

## Common Issues & Solutions

### Issue: "Invalid session" after sign in
**Solution**: Ensure `BETTER_AUTH_SECRET` is set and consistent. Changing the secret invalidates all sessions.

### Issue: CORS errors on auth endpoints
**Solution**: Add your domain to `trustedOrigins` in `lib/auth.ts`.

### Issue: "User already exists" on sign up
**Solution**: This is expected behavior. User should sign in instead.

### Issue: Session cookie not setting
**Solution**:
1. Ensure `nextCookies()` plugin is included
2. Check that you're on localhost or HTTPS in production
3. Verify `BETTER_AUTH_URL` matches the actual URL
