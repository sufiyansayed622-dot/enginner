import { createServerSupabase } from "@/lib/supabase/server";
import { Dashboard } from "@/components/Dashboard";
import type { Candidate, Job } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const supabase = createServerSupabase();

  const [{ data: candidates }, { data: jobs }] = await Promise.all([
    supabase.from("candidates").select("*").order("created_at", { ascending: false }),
    supabase.from("jobs").select("*").order("created_at", { ascending: false }),
  ]);

  return (
    <Dashboard
      initialCandidates={(candidates ?? []) as Candidate[]}
      jobs={(jobs ?? []) as Job[]}
    />
  );
}
