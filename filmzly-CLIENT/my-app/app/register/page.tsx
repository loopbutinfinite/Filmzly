"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { ApiError } from "@/lib/api";

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function validate(): string | null {
    if (username.trim().length < 3)
      return "Username must be at least 3 characters.";
    if (!/^[a-zA-Z0-9_]+$/.test(username.trim()))
      return "Username may only use letters, numbers, and underscores.";
    if (!email.includes("@")) return "Enter a valid email address.";
    if (password.length < 8)
      return "Password must be at least 8 characters.";
    return null;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const v = validate();
    if (v) {
      setError(v);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await register(username.trim(), email.trim(), password);
      router.push("/");
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Couldn't create your account.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-sm flex-col px-4 py-20">
      <div className="bulb-row mb-4 h-3 w-24 self-center opacity-60" aria-hidden />
      <h1 className="marquee-text text-center text-3xl text-bone">
        Join Filmzly
      </h1>
      <p className="mt-2 text-center text-sm text-ash">
        Build your watchlist and start logging.
      </p>

      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <Field
          label="Username"
          value={username}
          onChange={setUsername}
          autoComplete="username"
          autoFocus
          hint="3+ characters · letters, numbers, underscores"
        />
        <Field
          label="Email"
          type="email"
          value={email}
          onChange={setEmail}
          autoComplete="email"
        />
        <Field
          label="Password"
          type="password"
          value={password}
          onChange={setPassword}
          autoComplete="new-password"
          hint="At least 8 characters"
        />

        {error && <p className="text-sm text-oxblood-bright">{error}</p>}

        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-md bg-marquee py-2.5 font-medium text-ink transition-colors hover:bg-marquee-soft disabled:opacity-50"
        >
          {busy ? "Creating account…" : "Create account"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-ash">
        Already have an account?{" "}
        <Link href="/login" className="text-marquee hover:text-marquee-soft">
          Sign in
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
  hint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  autoComplete?: string;
  autoFocus?: boolean;
  hint?: string;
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
      {hint && <span className="mt-1 block text-xs text-ash-dim">{hint}</span>}
    </label>
  );
}
