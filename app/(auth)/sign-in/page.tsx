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
            Don&apos;t have an account?{" "}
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
