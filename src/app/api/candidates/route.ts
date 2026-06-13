import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import type { CandidateStatus, Field } from "@/lib/types";

export const runtime = "nodejs";

/**
 * [F3] List + filter candidates (admin, RLS-protected).
 * Query params: field, min_experience, status, willing, q, since
 */
export async function GET(req: Request) {
  const supabase = createServerSupabase();
  const { searchParams } = new URL(req.url);

  let query = supabase
    .from("candidates")
    .select("*")
    .order("created_at", { ascending: false });

  const field = searchParams.get("field") as Field | null;
  if (field) query = query.eq("field", field);

  const status = searchParams.get("status") as CandidateStatus | null;
  if (status) query = query.eq("status", status);

  const minExp = searchParams.get("min_experience");
  if (minExp) query = query.gte("years_experience", Number(minExp));

  const willing = searchParams.get("willing");
  if (willing === "true") query = query.eq("willing_to_relocate", true);
  if (willing === "false") query = query.eq("willing_to_relocate", false);

  const since = searchParams.get("since");
  if (since) query = query.gte("created_at", since);

  const q = searchParams.get("q");
  if (q) query = query.or(`full_name.ilike.%${q}%,email.ilike.%${q}%`);

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ candidates: data });
}
