"use client";

import { signOut } from "next-auth/react";

export default function AdminSignOut() {
  return (
    <button onClick={() => signOut({ callbackUrl: "/admin/login" })} className="text-sm font-semibold text-gray-6 underline underline-offset-4">
      Sign out
    </button>
  );
}
