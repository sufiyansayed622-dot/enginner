import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";

export const runtime = "nodejs";

/** List jobs (admin). */
export async function GET() {
  const supabase = createServerSupabase();
  const { data, error } = await supabase
    .from("jobs")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ jobs: data });
}

/** Create a job. */
export async function POST(req: Request) {
  const supabase = createServerSupabase();
  const body = await req.json().catch(() => ({}));
  const { title, field, min_experience, location_pref, requirements, email_template_id } =
    body;

  if (!title || !field) {
    return NextResponse.json(
      { error: "title and field are required." },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("jobs")
    .insert({
      title,
      field,
      min_experience: Number(min_experience) || 0,
      location_pref: location_pref ?? null,
      requirements: requirements ?? {},
      email_template_id: email_template_id ?? null,
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ job: data }, { status: 201 });
}
