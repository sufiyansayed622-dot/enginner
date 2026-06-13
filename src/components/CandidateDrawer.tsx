"use client";

import { useEffect, useState } from "react";
import type { Candidate, CandidateEvent, CandidateStatus } from "@/lib/types";
import { STATUS_ORDER } from "@/lib/types";
import { StatusBadge, FieldBadge, Pill } from "@/components/ui";
import { formatDate, timeAgo } from "@/lib/utils";
import { X, FileText, Loader2, MessageSquarePlus } from "lucide-react";

const EVENT_LABEL: Record<string, string> = {
  applied: "Applied",
  status_changed: "Status changed",
  email_sent: "Email sent",
  email_opened: "Email opened",
  form_completed: "Form completed",
  note: "Note",
};

export function CandidateDrawer({
  candidate,
  onClose,
  onUpdated,
}: {
  candidate: Candidate;
  onClose: () => void;
  onUpdated: (c: Candidate) => void;
}) {
  const [events, setEvents] = useState<CandidateEvent[]>([]);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [loadingEvents, setLoadingEvents] = useState(true);

  async function loadEvents() {
    setLoadingEvents(true);
    const res = await fetch(`/api/candidates/${candidate.id}`);
    const json = await res.json();
    setEvents(json.events ?? []);
    setLoadingEvents(false);
  }

  useEffect(() => {
    loadEvents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [candidate.id]);

  async function changeStatus(status: CandidateStatus) {
    setBusy(true);
    await fetch(`/api/candidates/${candidate.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    onUpdated({ ...candidate, status });
    await loadEvents();
    setBusy(false);
  }

  async function addNote() {
    if (!note.trim()) return;
    setBusy(true);
    await fetch(`/api/candidates/${candidate.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ note }),
    });
    setNote("");
    await loadEvents();
    setBusy(false);
  }

  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      {/* backdrop */}
      <div
        className="absolute inset-0 animate-fade-in bg-black/50"
        onClick={onClose}
      />
      {/* panel */}
      <aside className="relative z-10 flex h-full w-full max-w-md animate-slide-in flex-col border-l border-line bg-surface shadow-drawer">
        {/* header */}
        <div className="flex items-start justify-between border-b border-line p-5">
          <div>
            <h2 className="text-base font-semibold text-primary">
              {candidate.full_name}
            </h2>
            <p className="text-2xs text-tertiary">{candidate.email}</p>
            <div className="mt-2 flex items-center gap-1.5">
              <FieldBadge field={candidate.field} />
              <StatusBadge status={candidate.status} />
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-md p-1 text-tertiary transition-colors hover:bg-hover hover:text-primary"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-5">
          {/* profile grid */}
          <section className="grid grid-cols-2 gap-3">
            <Detail label="Experience" value={`${candidate.years_experience} years`} />
            <Detail label="Current role" value={candidate.current_role ?? "—"} />
            <Detail label="Location" value={candidate.current_location ?? "—"} />
            <Detail label="WhatsApp" value={candidate.whatsapp ?? "—"} />
            <Detail
              label="Relocate"
              value={candidate.willing_to_relocate ? "Willing" : "Not willing"}
            />
            <Detail
              label="Availability"
              value={candidate.availability_timeline ?? "—"}
            />
            <Detail label="Source" value={candidate.source_channel ?? "—"} />
            <Detail
              label="Consent"
              value={
                candidate.consent_at
                  ? `${candidate.consent_version} · ${formatDate(candidate.consent_at)}`
                  : "—"
              }
            />
          </section>

          {candidate.resume_url && (
            <a
              href={candidate.resume_url}
              target="_blank"
              rel="noreferrer"
              className="btn-ghost w-full"
            >
              <FileText className="h-4 w-4" />
              View resume
            </a>
          )}

          {/* status pipeline */}
          <section>
            <p className="label mb-2">Set status</p>
            <div className="flex flex-wrap gap-1.5">
              {STATUS_ORDER.map((s) => (
                <button
                  key={s}
                  disabled={busy || candidate.status === s}
                  onClick={() => changeStatus(s)}
                  className={`rounded-md border px-2.5 py-1 text-2xs font-medium transition-colors disabled:opacity-100 ${
                    candidate.status === s
                      ? "border-accent bg-accent-soft text-accent"
                      : "border-line text-secondary hover:bg-hover hover:text-primary"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </section>

          {/* note */}
          <section>
            <p className="label mb-2">Add note</p>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              placeholder="Logged a call, left voicemail…"
              className="field-input resize-none"
            />
            <button
              onClick={addNote}
              disabled={busy || !note.trim()}
              className="btn-ghost mt-2 w-full"
            >
              <MessageSquarePlus className="h-4 w-4" />
              Post note
            </button>
          </section>

          {/* activity log */}
          <section>
            <p className="label mb-2">Activity</p>
            {loadingEvents ? (
              <div className="flex justify-center py-6">
                <Loader2 className="h-4 w-4 animate-spin text-tertiary" />
              </div>
            ) : (
              <ol className="space-y-3">
                {events.map((ev) => (
                  <li key={ev.id} className="flex gap-3">
                    <div className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                    <div className="min-w-0">
                      <p className="text-xs text-primary">
                        {EVENT_LABEL[ev.type] ?? ev.type}
                        {ev.type === "status_changed" &&
                          ` · ${(ev.payload as any).from ?? "—"} → ${(ev.payload as any).to}`}
                      </p>
                      {ev.type === "note" && (
                        <p className="text-xs text-secondary">
                          {(ev.payload as any).text}
                        </p>
                      )}
                      <Pill>{timeAgo(ev.created_at)}</Pill>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      </aside>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="label">{label}</p>
      <p className="mt-0.5 text-sm text-secondary">{value}</p>
    </div>
  );
}
