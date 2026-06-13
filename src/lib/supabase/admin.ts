import { createClient } from "@supabase/supabase-js";
import { createMockSupabaseClient } from "./mock";

// Service-role client — bypasses RLS. SERVER-ONLY. Used by public endpoints
// (application intake, resume upload) and admin server routes. The key must
// never be imported into a client component.
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url || url.includes("YOUR-PROJECT") || url.includes("your-project")) {
    return createMockSupabaseClient() as any;
  }
  return createClient(
    url,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
}

