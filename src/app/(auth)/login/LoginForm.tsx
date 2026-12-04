"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

function safeCallbackUrl(url?: string) {
  if (url && url.startsWith("/") && !url.startsWith("//")) return url;
  return "/dashboard";
}

export default function LoginForm({ callbackUrl }: { callbackUrl?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const target = safeCallbackUrl(callbackUrl);
  const demoEnabled = process.env.NEXT_PUBLIC_DEMO_ENABLED === "true";

  async function doSignIn(signInEmail: string, signInPassword: string) {
    setError(null);
    const res = await signIn("credentials", {
      email: signInEmail.trim().toLowerCase(),
      password: signInPassword,
      redirect: false,
    });
    if (!res || res.error) {
      setError("Invalid email or password.");
      return false;
    }
    router.push(target);
    router.refresh();
    return true;
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await doSignIn(email, password);
    } finally {
      setLoading(false);
    }
  }

  async function tryDemo() {
    const demoEmail = "demo@invoiceflow.dev";
    const demoPassword = "Demo12345!";
    setEmail(demoEmail);
    setPassword(demoPassword);
    setDemoLoading(true);
    try {
      await doSignIn(demoEmail, demoPassword);
    } finally {
      setDemoLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-300">Email</label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mt-1 w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-400 outline-none focus:border-indigo-400"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-300">Password</label>
        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mt-1 w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-400 outline-none focus:border-indigo-400"
        />
      </div>
      {error ? <p className="text-sm text-rose-300">{error}</p> : null}
      <button
        type="submit"
        disabled={loading || demoLoading}
        className="w-full rounded-md bg-indigo-500 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-400 disabled:opacity-60"
      >
        {loading ? "Signing in..." : "Sign in"}
      </button>
      {demoEnabled ? (
        <button
          type="button"
          onClick={tryDemo}
          disabled={loading || demoLoading}
          className="w-full rounded-md border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-slate-100 hover:bg-white/10 disabled:opacity-60"
        >
          {demoLoading ? "Signing in..." : "Try the demo"}
        </button>
      ) : null}
      <p className="text-sm text-slate-300">
        No account?{" "}
        <Link href="/signup" className="font-medium text-indigo-300 underline">
          Sign up
        </Link>
      </p>
    </form>
  );
}