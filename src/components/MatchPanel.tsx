"use client";

import { useState } from "react";
import type { Candidate, Job } from "@/lib/types";
import { FieldBadge, EmptyState } from "@/components/ui";
import { Loader2, Send, Target, CheckCircle2 } from "lucide-react";

/** [F5/F6] Job matching preview + simulated bulk email dispatch. */
export function MatchPanel({ jobs }: { jobs: Job[] }) {
  const [jobId, setJobId] = useState<string>(jobs[0]?.id ?? "");
  const [matches, setMatches] = useState<Candidate[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<{ sent: number; simulated: boolean } | null>(
    null
  );

  async function runMatch() {
    if (!jobId) return;
    setLoading(true);
    setResult(null);
    const res = await fetch(`/api/jobs/${jobId}/matches`);
    const json = await res.json();
    setMatches(json.matches ?? []);
    setLoading(false);
  }

  async function sendEmails() {
    if (!jobId) return;
    setSending(true);
    const res = await fetch(`/api/jobs/${jobId}/send`, { method: "POST" });
    const json = await res.json();
    setResult({ sent: json.sent ?? 0, simulated: json.simulated });
    setSending(false);
  }

  return (
    <div className="card p-5">
      <div className="mb-4 flex items-center gap-2">
        <Target className="h-4 w-4 text-accent" strokeWidth={1.5} />
        <h3 className="text-sm font-medium text-primary">Matching &amp; outreach</h3>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <select
          value={jobId}
          onChange={(e) => {
            setJobId(e.target.value);
            setMatches(null);
            setResult(null);
          }}
          className="flex-1 rounded-md border border-line bg-base px-2.5 py-1.5 text-xs text-secondary focus:border-accent"
        >
          {jobs.map((j) => (
            <option key={j.id} value={j.id}>
              {j.title} · {j.field} · {j.min_experience}+ yrs
            </option>
          ))}
        </select>
        <button onClick={runMatch} disabled={loading} className="btn-ghost">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Preview matches"}
        </button>
      </div>

      {matches !== null && (
        <div className="mt-4">
          {matches.length === 0 ? (
            <EmptyState title="No candidates match this job" />
          ) : (
            <>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-2xs text-tertiary">
                  {matches.length} matched candidate{matches.length !== 1 && "s"}
                </span>
                <button
                  onClick={sendEmails}
                  disabled={sending}
                  className="btn-primary py-1.5 text-xs"
                >
                  {sending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                  Send templated emails
                </button>
              </div>

              <div className="max-h-56 space-y-1 overflow-y-auto rounded-md border border-line">
                {matches.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between border-b border-line/60 px-3 py-2 last:border-0"
                  >
                    <div>
                      <span className="text-xs text-primary">{c.full_name}</span>
                      <span className="ml-2 text-2xs text-tertiary">{c.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-2xs text-tertiary">
                        {c.years_experience}y
                      </span>
                      <FieldBadge field={c.field} />
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {result && (
        <div className="mt-3 flex items-center gap-2 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-400">
          <CheckCircle2 className="h-4 w-4" />
          {result.simulated
            ? `Simulated ${result.sent} email(s) — set RESEND_API_KEY to send for real. Candidates advanced to "contacted".`
            : `Sent ${result.sent} email(s). Candidates advanced to "contacted".`}
        </div>
      )}
    </div>
  );
}
