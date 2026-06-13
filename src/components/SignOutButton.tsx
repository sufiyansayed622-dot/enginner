"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { LogOut } from "lucide-react";

export function SignOutButton() {
  const router = useRouter();
  async function signOut() {
    await createClient().auth.signOut();
    router.push("/login");
    router.refresh();
  }
  return (
    <button
      onClick={signOut}
      className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-2xs text-secondary transition-colors hover:bg-hover hover:text-primary"
    >
      <LogOut className="h-3.5 w-3.5" />
      Sign out
    </button>
  );
}
