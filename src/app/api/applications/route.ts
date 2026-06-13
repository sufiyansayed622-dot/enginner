import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Field } from "@/lib/types";

export const runtime = "nodejs";

const FIELDS: Field[] = ["electrical", "real_estate", "other"];
const CONSENT_VERSION = "v1";

/**
 * [F2] PUBLIC application intake.
 * Stores a consented candidate via the service-role client (bypasses RLS).
 * Rejects submissions without explicit consent (also enforced by a CHECK
 * constraint in the DB as defence-in-depth).
 */
export async function POST(req: Request) {
  let body: Record<string, any>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const {
    full_name,
    email,
    whatsapp,
    field,
    years_experience,
    current_location,
    current_role,
    willing_to_relocate,
    availability_timeline,
    resume_url,
    source_channel,
    consent_given,
  } = body;

  // --- validation ---
  if (!full_name || !email) {
    return NextResponse.json(
      { error: "Full name and email are required." },
      { status: 400 }
    );
  }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(email))) {
    return NextResponse.json({ error: "Invalid email." }, { status: 400 });
  }
  if (consent_given !== true) {
    return NextResponse.json(
      { error: "Consent is required to submit an application." },
      { status: 400 }
    );
  }
  const safeField: Field = FIELDS.includes(field) ? field : "other";

  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from("candidates")
    .insert({
      full_name: String(full_name).trim(),
      email: String(email).trim().toLowerCase(),
      whatsapp: whatsapp ? String(whatsapp).trim() : null,
      field: safeField,
      years_experience: Number.isFinite(+years_experience) ? +years_experience : 0,
      current_location: current_location ?? null,
      current_role: current_role ?? null,
      willing_to_relocate: Boolean(willing_to_relocate),
      availability_timeline: availability_timeline ?? null,
      resume_url: resume_url ?? null,
      source_channel: source_channel ?? "direct",
      status: "applied",
      consent_given: true,
      consent_version: CONSENT_VERSION,
      consent_at: new Date().toISOString(),
    })
    .select("id")
    .single();

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json(
        { error: "An application with this email already exists." },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // activity log
  await supabase.from("events").insert({
    candidate_id: data.id,
    type: "applied",
    payload: { source: source_channel ?? "direct" },
  });

  return NextResponse.json({ ok: true, id: data.id }, { status: 201 });
}
