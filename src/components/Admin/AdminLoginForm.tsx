"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";

export default function AdminLoginForm({ sent = false }: { sent?: boolean }) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    await signIn("email", { email, callbackUrl: "/admin/dashboard" });
    setLoading(false);
  }

  return (
    <form onSubmit={submit} className="mt-8 space-y-5">
      {sent && (
        <p className="border-l-4 border-green bg-green/10 px-4 py-3 text-sm text-charcoal">
          Check your inbox for the secure sign-in link.
        </p>
      )}
      <label className="block text-sm font-semibold text-charcoal">
        Admin email
        <input
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="mt-2 h-12 w-full border border-gray-3 px-4 outline-none focus:border-coral focus:ring-1 focus:ring-coral"
          placeholder="you@example.com"
        />
      </label>
      <button disabled={loading} className="w-full bg-charcoal px-5 py-4 text-xs font-bold uppercase tracking-[0.18em] text-white hover:bg-ink disabled:opacity-60">
        {loading ? "Sending link…" : "Email me a sign-in link"}
      </button>
      <p className="text-xs leading-5 text-gray-5">Only email addresses listed in ADMIN_EMAILS can access orders.</p>
    </form>
  );
}
