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

interface PasswordStrength {
  score: number; // 0-4
  label: string;
  color: string;
}

/**
 * Calculate password strength based on complexity requirements
 * Returns a score from 0 (weak) to 4 (very strong)
 */
function calculatePasswordStrength(password: string): PasswordStrength {
  let score = 0;

  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++; // Has both cases
  if (/\d/.test(password)) score++; // Has number
  if (/[^a-zA-Z0-9]/.test(password)) score++; // Has special char

  // Cap at 4
  score = Math.min(score, 4);

  const labels = ['Very Weak', 'Weak', 'Fair', 'Strong', 'Very Strong'];
  const colors = [
    'bg-red-500',
    'bg-orange-500',
    'bg-yellow-500',
    'bg-blue-500',
    'bg-green-500'
  ];

  return {
    score,
    label: labels[score],
    color: colors[score]
  };
}

/**
 * Validate password meets security requirements
 */
function validatePassword(password: string): string | null {
  if (password.length < 8) {
    return 'Password must be at least 8 characters';
  }

  if (!/[a-z]/.test(password)) {
    return 'Password must contain at least one lowercase letter';
  }

  if (!/[A-Z]/.test(password)) {
    return 'Password must contain at least one uppercase letter';
  }

  if (!/\d/.test(password)) {
    return 'Password must contain at least one number';
  }

  return null;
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

  // Calculate password strength whenever password changes
  const passwordStrength = calculatePasswordStrength(state.password);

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

    // Validate password strength with enhanced requirements
    const passwordError = validatePassword(state.password);
    if (passwordError) {
      setState((s) => ({
        ...s,
        error: passwordError,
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
    } catch {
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

        {/* Password strength indicator */}
        {state.password && (
          <div className="mt-2 space-y-1">
            <div className="flex gap-1">
              {[0, 1, 2, 3, 4].map((level) => (
                <div
                  key={level}
                  className={`h-1 flex-1 rounded ${
                    level <= passwordStrength.score
                      ? passwordStrength.color
                      : 'bg-foreground/20'
                  }`}
                />
              ))}
            </div>
            <p className={`text-xs font-bold ${
              passwordStrength.score >= 3 ? 'text-green-600' : 'text-orange-600'
            }`}>
              Strength: {passwordStrength.label}
            </p>
          </div>
        )}

        <div className="mt-2 text-xs text-foreground/60 space-y-1">
          <p>Password must contain:</p>
          <ul className="list-disc list-inside space-y-0.5 ml-2">
            <li className={state.password.length >= 8 ? 'text-green-600 font-bold' : ''}>
              At least 8 characters
            </li>
            <li className={/[A-Z]/.test(state.password) ? 'text-green-600 font-bold' : ''}>
              One uppercase letter
            </li>
            <li className={/[a-z]/.test(state.password) ? 'text-green-600 font-bold' : ''}>
              One lowercase letter
            </li>
            <li className={/\d/.test(state.password) ? 'text-green-600 font-bold' : ''}>
              One number
            </li>
          </ul>
        </div>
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
