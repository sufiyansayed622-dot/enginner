"use client";

import { createBrowserClient } from "@supabase/ssr";
import { createMockSupabaseClient } from "./mock-client";

// Browser client — uses the public anon key. Subject to RLS (admin-only
// tables are unreadable until authenticated). Used for admin login.
export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url || url.includes("YOUR-PROJECT") || url.includes("your-project")) {
    return createMockSupabaseClient() as any;
  }
  return createBrowserClient(
    url,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}


