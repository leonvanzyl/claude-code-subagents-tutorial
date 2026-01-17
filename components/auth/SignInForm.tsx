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
