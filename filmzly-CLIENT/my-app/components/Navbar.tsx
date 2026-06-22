"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

function NavLink({ href, label }: { href: string; label: string }) {
  const pathname = usePathname();
  const active = pathname === href || pathname.startsWith(`${href}/`);
  return (
    <Link
      href={href}
      className={`text-sm transition-colors ${
        active ? "text-marquee" : "text-ash hover:text-bone"
      }`}
    >
      {label}
    </Link>
  );
}

export function Navbar() {
  const { user, logout, loading } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-velvet-2 bg-ink/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Link href="/" className="group flex items-center gap-2">
          <span aria-hidden className="text-marquee">◉</span>
          <span className="marquee-text text-2xl text-bone group-hover:text-marquee-soft">
            Filmzly <span className="text-marquee border-2 p-1">BETA</span>
          </span>
        </Link>

        <nav className="flex items-center gap-5">
          <NavLink href="/movies" label="Browse" />
          {user && <NavLink href="/list" label="My List" />}
          {user && <NavLink href="/profile" label="Profile" />}

          {loading ? null : user ? (
            <div className="flex items-center gap-3 pl-1">
              <span className="hidden text-sm text-ash sm:inline">
                @{user.username}
              </span>
              <button
                onClick={logout}
                className="rounded-md border border-velvet-2 px-3 py-1.5 text-sm text-ash transition-colors hover:border-oxblood hover:text-bone"
              >
                Sign out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 pl-1">
              <Link
                href="/login"
                className="text-sm text-ash hover:text-bone"
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className="rounded-md bg-marquee px-3 py-1.5 text-sm font-medium text-ink transition-colors hover:bg-marquee-soft"
              >
                Join
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
