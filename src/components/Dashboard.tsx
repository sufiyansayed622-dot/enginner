"use client";

import { useMemo, useState } from "react";
import type { Candidate, CandidateFilters, Job } from "@/lib/types";
import { Filters } from "@/components/Filters";
import { CandidateTable } from "@/components/CandidateTable";
import { CandidateDrawer } from "@/components/CandidateDrawer";
import { ChatPane } from "@/components/ChatPane";
import { MatchPanel } from "@/components/MatchPanel";
import { EmptyState } from "@/components/ui";
import { Sparkles } from "lucide-react";

export function Dashboard({
  initialCandidates,
  jobs,
}: {
  initialCandidates: Candidate[];
  jobs: Job[];
}) {
  const [candidates, setCandidates] = useState<Candidate[]>(initialCandidates);
  const [filters, setFilters] = useState<CandidateFilters>({});
  const [selected, setSelected] = useState<Candidate | null>(null);
  const [chatOpen, setChatOpen] = useState(false);

  // client-side filtering for instant feedback (server filter also available)
  const filtered = useMemo(() => {
    return candidates.filter((c) => {
      if (filters.field && c.field !== filters.field) return false;
      if (filters.status && c.status !== filters.status) return false;
      if (
        filters.min_experience !== undefined &&
        c.years_experience < filters.min_experience
      )
        return false;
      if (
        filters.willing_to_relocate !== undefined &&
        c.willing_to_relocate !== filters.willing_to_relocate
      )
        return false;
      if (filters.q) {
        const q = filters.q.toLowerCase();
        if (
          !c.full_name.toLowerCase().includes(q) &&
          !c.email.toLowerCase().includes(q)
        )
          return false;
      }
      return true;
    });
  }, [candidates, filters]);

  const stats = useMemo(() => {
    const by = (s: string) => candidates.filter((c) => c.status === s).length;
    return {
      total: candidates.length,
      applied: by("applied"),
      contacted: by("contacted"),
      shortlisted: by("shortlisted"),
    };
  }, [candidates]);

  function handleUpdated(updated: Candidate) {
    setCandidates((cs) => cs.map((c) => (c.id === updated.id ? updated : c)));
    setSelected(updated);
  }

  return (
    <div className="flex h-[calc(100vh-3rem)]">
      {/* main column */}
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-6xl space-y-6 p-6">
          {/* header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-lg font-semibold tracking-tight text-primary">
                Candidates
              </h1>
              <p className="text-xs text-tertiary">
                {stats.total} total · {stats.applied} applied · {stats.contacted}{" "}
                contacted · {stats.shortlisted} shortlisted
              </p>
            </div>
            <button
              onClick={() => setChatOpen((v) => !v)}
              className={`btn ${
                chatOpen
                  ? "border border-accent/40 bg-accent-soft text-accent"
                  : "btn-ghost"
              }`}
            >
              <Sparkles className="h-4 w-4" />
              Assistant
            </button>
          </div>

          {/* stat cards */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="Total" value={stats.total} />
            <Stat label="Applied" value={stats.applied} />
            <Stat label="Contacted" value={stats.contacted} accent />
            <Stat label="Shortlisted" value={stats.shortlisted} />
          </div>

          {/* matching */}
          {jobs.length > 0 && <MatchPanel jobs={jobs} />}

          {/* filters + table */}
          <div className="space-y-3">
            <Filters filters={filters} onChange={setFilters} />
            {filtered.length === 0 ? (
              <div className="card">
                <EmptyState
                  title="No candidates match these filters"
                  hint="Adjust or clear the filters above to see more results."
                  action={
                    <button
                      onClick={() => setFilters({})}
                      className="btn-ghost"
                    >
                      Clear filters
                    </button>
                  }
                />
              </div>
            ) : (
              <CandidateTable
                candidates={filtered}
                onSelect={setSelected}
                selectedId={selected?.id}
              />
            )}
          </div>
        </div>
      </div>

      {/* chat pane (inline sidebar) */}
      {chatOpen && (
        <div className="hidden w-96 shrink-0 lg:block">
          <ChatPane onClose={() => setChatOpen(false)} />
        </div>
      )}

      {/* candidate drawer (overlay) */}
      {selected && (
        <CandidateDrawer
          candidate={selected}
          onClose={() => setSelected(null)}
          onUpdated={handleUpdated}
        />
      )}
    </div>
  );
}

function Stat({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent?: boolean;
}) {
  return (
    <div className="card px-4 py-3">
      <p className="label">{label}</p>
      <p
        className={`mt-1 font-mono text-2xl font-semibold ${
          accent ? "text-accent" : "text-primary"
        }`}
      >
        {value}
      </p>
    </div>
  );
}
