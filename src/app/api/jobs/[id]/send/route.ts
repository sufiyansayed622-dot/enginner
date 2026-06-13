import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { matchCandidates, renderTemplate } from "@/lib/matching";

export const runtime = "nodejs";

/**
 * [F6] Bulk automated outreach to matched candidates.
 *
 * Uses Resend if RESEND_API_KEY is set; otherwise runs in SIMULATION mode
 * (no external send) so the hackathon demo always works. Either way it:
 *   - renders the job's email template per candidate
 *   - writes an `email_sent` event
 *   - advances candidate status applied -> contacted
 */
export async function POST(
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

  const { data: template } = job.email_template_id
    ? await supabase
        .from("email_templates")
        .select("*")
        .eq("id", job.email_template_id)
        .single()
    : { data: null };

  const matches = await matchCandidates(supabase, job);
  if (matches.length === 0) {
    return NextResponse.json({ ok: true, sent: 0, simulated: true, results: [] });
  }

  const formBase =
    process.env.FOLLOWUP_FORM_BASE_URL ||
    `${process.env.NEXT_PUBLIC_APP_URL || ""}/apply`;
  const resendKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || "UAE Talent <noreply@example.com>";

  // Lazy import so the app builds without the dependency configured.
  let resend: any = null;
  if (resendKey) {
    const { Resend } = await import("resend");
    resend = new Resend(resendKey);
  }

  const subject =
    template?.subject || `A UAE ${job.title} role matched to your profile`;
  const bodyTemplate =
    template?.body ||
    "Hi {{name}},\n\nA UAE role matches your profile. Apply here: {{form_link}}";

  const results: { email: string; status: string }[] = [];

  for (const c of matches) {
    const formLink = `${formBase}?candidate_id=${c.id}&job_id=${job.id}`;
    const body = renderTemplate(bodyTemplate, {
      name: c.full_name,
      form_link: formLink,
    });

    let sendStatus = "simulated";
    if (resend) {
      try {
        await resend.emails.send({
          from,
          to: c.email,
          subject,
          text: body,
        });
        sendStatus = "sent";
      } catch (e: any) {
        sendStatus = `error: ${e.message}`;
      }
    }

    await supabase.from("events").insert({
      candidate_id: c.id,
      job_id: job.id,
      type: "email_sent",
      payload: { subject, simulated: !resend, form_link: formLink },
    });

    // advance pipeline (don't downgrade later stages)
    if (c.status === "applied") {
      await supabase
        .from("candidates")
        .update({ status: "contacted" })
        .eq("id", c.id);
    }

    results.push({ email: c.email, status: sendStatus });
  }

  return NextResponse.json({
    ok: true,
    sent: results.length,
    simulated: !resend,
    results,
  });
}
