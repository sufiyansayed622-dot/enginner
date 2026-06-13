import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { matchCandidates } from "@/lib/matching";

export const runtime = "nodejs";

/** [F5] Preview candidates matching a job's requirements. */
export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const supabase = createServerSupabase();

  const { data: job, error: jErr } = await supabase
    .from("jobs")
    .select("*")
    .eq("id", params.id)
    .single();
  if (jErr) return NextResponse.json({ error: jErr.message }, { status: 404 });

  try {
    const matches = await matchCandidates(supabase, job);
    return NextResponse.json({ job, matches, count: matches.length });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
