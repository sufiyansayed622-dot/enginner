import type { SupabaseClient } from "@supabase/supabase-js";
import type { Field, CandidateStatus } from "./types";

/**
 * [F4] Tool definitions exposed to Claude, plus their executors.
 * The chatbot is GROUNDED: Claude may only state facts returned by these
 * tools. Tools run against the live (RLS-protected) database.
 */

export const TOOLS = [
  {
    name: "query_candidates",
    description:
      "Search candidates by structured filters. Returns matching candidate rows. Use this for questions like 'show electrical engineers with 5+ years willing to relocate'.",
    input_schema: {
      type: "object" as const,
      properties: {
        field: {
          type: "string",
          enum: ["electrical", "real_estate", "other"],
          description: "Engineering field filter.",
        },
        min_experience: {
          type: "number",
          description: "Minimum years of experience (inclusive).",
        },
        status: {
          type: "string",
          enum: ["applied", "contacted", "screening", "shortlisted", "rejected"],
          description: "Pipeline status filter.",
        },
        willing_to_relocate: {
          type: "boolean",
          description: "Whether the candidate is willing to relocate to the UAE.",
        },
        name_contains: {
          type: "string",
          description: "Case-insensitive substring match on full name or email.",
        },
        limit: { type: "number", description: "Max rows (default 25)." },
      },
    },
  },
  {
    name: "get_candidate",
    description:
      "Fetch one candidate's full profile and recent activity/event history by name or email. Use for 'has Rahul been contacted?'.",
    input_schema: {
      type: "object" as const,
      properties: {
        name_or_email: {
          type: "string",
          description: "Full name (or part) or email of the candidate.",
        },
      },
      required: ["name_or_email"],
    },
  },
  {
    name: "count_candidates",
    description:
      "Return an aggregate count of candidates matching optional filters. Use for 'how many real estate candidates are shortlisted?'.",
    input_schema: {
      type: "object" as const,
      properties: {
        field: { type: "string", enum: ["electrical", "real_estate", "other"] },
        status: {
          type: "string",
          enum: ["applied", "contacted", "screening", "shortlisted", "rejected"],
        },
        willing_to_relocate: { type: "boolean" },
        min_experience: { type: "number" },
      },
    },
  },
  {
    name: "list_recent_applications",
    description:
      "List candidates who applied recently. Use for 'who applied this week?'.",
    input_schema: {
      type: "object" as const,
      properties: {
        days: { type: "number", description: "Look-back window in days (default 7)." },
        limit: { type: "number", description: "Max rows (default 25)." },
      },
    },
  },
] as const;

type ToolInput = Record<string, any>;

const SELECT =
  "id, full_name, email, whatsapp, field, years_experience, current_location, current_role, willing_to_relocate, status, created_at";

export async function runTool(
  supabase: SupabaseClient,
  name: string,
  input: ToolInput
): Promise<unknown> {
  switch (name) {
    case "query_candidates": {
      let q = supabase.from("candidates").select(SELECT);
      if (input.field) q = q.eq("field", input.field as Field);
      if (input.status) q = q.eq("status", input.status as CandidateStatus);
      if (typeof input.willing_to_relocate === "boolean")
        q = q.eq("willing_to_relocate", input.willing_to_relocate);
      if (typeof input.min_experience === "number")
        q = q.gte("years_experience", input.min_experience);
      if (input.name_contains)
        q = q.or(
          `full_name.ilike.%${input.name_contains}%,email.ilike.%${input.name_contains}%`
        );
      q = q
        .order("years_experience", { ascending: false })
        .limit(Math.min(Number(input.limit) || 25, 100));
      const { data, error } = await q;
      if (error) return { error: error.message };
      return { count: data?.length ?? 0, candidates: data };
    }

    case "get_candidate": {
      const { data: rows, error } = await supabase
        .from("candidates")
        .select("*")
        .or(
          `full_name.ilike.%${input.name_or_email}%,email.ilike.%${input.name_or_email}%`
        )
        .limit(1);
      if (error) return { error: error.message };
      if (!rows || rows.length === 0)
        return { found: false, message: "No matching candidate." };
      const candidate = rows[0];
      const { data: events } = await supabase
        .from("events")
        .select("type, payload, created_at")
        .eq("candidate_id", candidate.id)
        .order("created_at", { ascending: false })
        .limit(20);
      return { found: true, candidate, events: events ?? [] };
    }

    case "count_candidates": {
      let q = supabase
        .from("candidates")
        .select("id", { count: "exact", head: true });
      if (input.field) q = q.eq("field", input.field as Field);
      if (input.status) q = q.eq("status", input.status as CandidateStatus);
      if (typeof input.willing_to_relocate === "boolean")
        q = q.eq("willing_to_relocate", input.willing_to_relocate);
      if (typeof input.min_experience === "number")
        q = q.gte("years_experience", input.min_experience);
      const { count, error } = await q;
      if (error) return { error: error.message };
      return { count: count ?? 0 };
    }

    case "list_recent_applications": {
      const days = Number(input.days) || 7;
      const since = new Date(Date.now() - days * 86400_000).toISOString();
      const { data, error } = await supabase
        .from("candidates")
        .select(SELECT)
        .gte("created_at", since)
        .order("created_at", { ascending: false })
        .limit(Math.min(Number(input.limit) || 25, 100));
      if (error) return { error: error.message };
      return { since, count: data?.length ?? 0, candidates: data };
    }

    default:
      return { error: `Unknown tool: ${name}` };
  }
}
