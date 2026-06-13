import type { SupabaseClient } from "@supabase/supabase-js";
import type { Candidate, Job } from "./types";

/**
 * [F5] Rules-based matching engine.
 *
 * matches(job) = candidates WHERE
 *     field = job.field
 *     AND years_experience >= job.min_experience
 *     AND willing_to_relocate = true
 *     AND status NOT IN ('rejected', 'shortlisted')
 *
 * Returned ranked by experience desc, then most-recent application.
 */
export async function matchCandidates(
  supabase: SupabaseClient,
  job: Pick<Job, "field" | "min_experience">
): Promise<Candidate[]> {
  const { data, error } = await supabase
    .from("candidates")
    .select("*")
    .eq("field", job.field)
    .gte("years_experience", job.min_experience)
    .eq("willing_to_relocate", true)
    .not("status", "in", "(rejected,shortlisted)")
    .order("years_experience", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []) as Candidate[];
}

/** Render an email template with merge fields. */
export function renderTemplate(
  body: string,
  vars: { name: string; form_link: string }
): string {
  return body
    .replaceAll("{{name}}", vars.name)
    .replaceAll("{{form_link}}", vars.form_link);
}
