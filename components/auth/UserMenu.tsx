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
