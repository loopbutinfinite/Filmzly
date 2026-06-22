"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { ApiError } from "@/lib/api";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [usernameOrEmail, setUsernameOrEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await login(usernameOrEmail.trim(), password);
      router.push("/");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't sign you in.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-sm flex-col px-4 py-20">
      <div className="bulb-row mb-4 h-3 w-24 self-center opacity-60" aria-hidden />
      <h1 className="marquee-text text-center text-3xl text-bone">Welcome back</h1>
      <p className="mt-2 text-center text-sm text-ash">
        Sign in to get to your lists.
      </p>

      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <Field
          label="Username or email"
          value={usernameOrEmail}
          onChange={setUsernameOrEmail}
          autoComplete="username"
          autoFocus
        />
        <Field
          label="Password"
          type="password"
          value={password}
          onChange={setPassword}
          autoComplete="current-password"
        />

        {error && <p className="text-sm text-oxblood-bright">{error}</p>}

        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-md bg-marquee py-2.5 font-medium text-ink transition-colors hover:bg-marquee-soft disabled:opacity-50"
        >
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-ash">
        New here?{" "}
        <Link href="/register" className="text-marquee hover:text-marquee-soft">
          Create an account
        </Link>
      </p>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  autoComplete,
  autoFocus,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  autoComplete?: string;
  autoFocus?: boolean;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-ash">{label}</span>
      <input
        type={type}
        value={value}
        autoComplete={autoComplete}
        autoFocus={autoFocus}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-md border border-velvet-2 bg-velvet px-3 py-2 text-bone placeholder:text-ash-dim focus:border-marquee focus:outline-none"
      />
    </label>
  );
}
