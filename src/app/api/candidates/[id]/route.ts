import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import type { CandidateStatus } from "@/lib/types";

export const runtime = "nodejs";

const STATUSES: CandidateStatus[] = [
  "applied",
  "contacted",
  "screening",
  "shortlisted",
  "rejected",
];

/** Full candidate profile + event history. */
export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const supabase = createServerSupabase();

  const [{ data: candidate, error: cErr }, { data: events, error: eErr }] =
    await Promise.all([
      supabase.from("candidates").select("*").eq("id", params.id).single(),
      supabase
        .from("events")
        .select("*")
        .eq("candidate_id", params.id)
        .order("created_at", { ascending: false }),
    ]);

  if (cErr) return NextResponse.json({ error: cErr.message }, { status: 404 });
  if (eErr) return NextResponse.json({ error: eErr.message }, { status: 500 });

  return NextResponse.json({ candidate, events });
}

/**
 * [F3] PATCH: change status and/or append an admin note.
 * Both actions write an entry to the events activity log.
 */
export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  const supabase = createServerSupabase();
  const body = await req.json().catch(() => ({}));
  const { status, note } = body as { status?: CandidateStatus; note?: string };

  // --- status change ---
  if (status) {
    if (!STATUSES.includes(status)) {
      return NextResponse.json({ error: "Invalid status." }, { status: 400 });
    }
    const { data: prev } = await supabase
      .from("candidates")
      .select("status")
      .eq("id", params.id)
      .single();

    const { error } = await supabase
      .from("candidates")
      .update({ status })
      .eq("id", params.id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await supabase.from("events").insert({
      candidate_id: params.id,
      type: "status_changed",
      payload: { from: prev?.status ?? null, to: status },
    });
  }

  // --- note ---
  if (note && note.trim()) {
    await supabase.from("events").insert({
      candidate_id: params.id,
      type: "note",
      payload: { text: note.trim() },
    });
  }

  if (!status && !(note && note.trim())) {
    return NextResponse.json(
      { error: "Provide a status and/or note." },
      { status: 400 }
    );
  }

  return NextResponse.json({ ok: true });
}
