import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

const BUCKET = process.env.NEXT_PUBLIC_RESUME_BUCKET || "resumes";
const MAX_BYTES = 8 * 1024 * 1024; // 8 MB
const ALLOWED = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

/**
 * PUBLIC resume upload. Validates type + size, stores in a private bucket,
 * returns a signed URL (7 days) plus the storage path for persistence.
 */
export async function POST(req: Request) {
  const form = await req.formData();
  const file = form.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided." }, { status: 400 });
  }
  if (!ALLOWED.has(file.type)) {
    return NextResponse.json(
      { error: "Only PDF or Word documents are allowed." },
      { status: 415 }
    );
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "File exceeds 8 MB limit." },
      { status: 413 }
    );
  }

  const supabase = createAdminClient();
  const ext = file.name.split(".").pop() || "pdf";
  // deterministic-ish unique key without Math.random/Date.now misuse on client
  const key = `${crypto.randomUUID()}.${ext}`;

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(key, file, { contentType: file.type, upsert: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const { data: signed } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(key, 60 * 60 * 24 * 7);

  return NextResponse.json({
    ok: true,
    path: key,
    url: signed?.signedUrl ?? null,
  });
}
