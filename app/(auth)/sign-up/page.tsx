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
