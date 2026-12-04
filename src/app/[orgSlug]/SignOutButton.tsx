"use client";

import { signOut } from "next-auth/react";

export default function SignOutButton() {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: "/login" })}
      className="rounded-md border border-white/10 px-3 py-1.5 text-sm text-slate-100 hover:bg-slate-900/50"
    >
      Sign out
    </button>
  );
}
