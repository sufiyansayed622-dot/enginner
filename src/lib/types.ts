// Shared domain types mirroring the Supabase schema.

export type Field = "electrical" | "real_estate" | "other";

export type CandidateStatus =
  | "applied"
  | "contacted"
  | "screening"
  | "shortlisted"
  | "rejected";

export type EventType =
  | "applied"
  | "status_changed"
  | "email_sent"
  | "email_opened"
  | "form_completed"
  | "note";

export interface Candidate {
  id: string;
  full_name: string;
  email: string;
  whatsapp: string | null;
  field: Field;
  years_experience: number;
  current_location: string | null;
  current_role: string | null;
  willing_to_relocate: boolean;
  availability_timeline: string | null;
  resume_url: string | null;
  source_channel: string | null;
  status: CandidateStatus;
  consent_given: boolean;
  consent_version: string | null;
  consent_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface CandidateEvent {
  id: string;
  candidate_id: string;
  job_id: string | null;
  type: EventType;
  payload: Record<string, unknown>;
  created_at: string;
}

export interface Job {
  id: string;
  title: string;
  field: Field;
  min_experience: number;
  location_pref: string | null;
  requirements: Record<string, unknown>;
  email_template_id: string | null;
  created_at: string;
}

export interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  body: string;
  created_at: string;
}

export interface CandidateFilters {
  field?: Field;
  min_experience?: number;
  status?: CandidateStatus;
  willing_to_relocate?: boolean;
  q?: string; // free-text name/email search
  since?: string; // ISO date for recency
}

export const FIELD_LABELS: Record<Field, string> = {
  electrical: "Electrical",
  real_estate: "Real Estate",
  other: "Other",
};

export const STATUS_LABELS: Record<CandidateStatus, string> = {
  applied: "Applied",
  contacted: "Contacted",
  screening: "Screening",
  shortlisted: "Shortlisted",
  rejected: "Rejected",
};

export const STATUS_ORDER: CandidateStatus[] = [
  "applied",
  "contacted",
  "screening",
  "shortlisted",
  "rejected",
];
