"use client";

import { Search } from "lucide-react";
import type { CandidateFilters, Field, CandidateStatus } from "@/lib/types";

const SELECT_CLS =
  "rounded-md border border-line bg-base px-2.5 py-1.5 text-xs text-secondary focus:border-accent";

export function Filters({
  filters,
  onChange,
}: {
  filters: CandidateFilters;
  onChange: (f: CandidateFilters) => void;
}) {
  function patch(p: Partial<CandidateFilters>) {
    onChange({ ...filters, ...p });
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-tertiary" />
        <input
          value={filters.q ?? ""}
          onChange={(e) => patch({ q: e.target.value || undefined })}
          placeholder="Search name or email…"
          className="w-56 rounded-md border border-line bg-base py-1.5 pl-8 pr-3 text-xs text-primary placeholder:text-tertiary focus:border-accent"
        />
      </div>

      <select
        className={SELECT_CLS}
        value={filters.field ?? ""}
        onChange={(e) =>
          patch({ field: (e.target.value || undefined) as Field | undefined })
        }
      >
        <option value="">All fields</option>
        <option value="electrical">Electrical</option>
        <option value="real_estate">Real Estate</option>
        <option value="other">Other</option>
      </select>

      <select
        className={SELECT_CLS}
        value={filters.status ?? ""}
        onChange={(e) =>
          patch({
            status: (e.target.value || undefined) as CandidateStatus | undefined,
          })
        }
      >
        <option value="">All statuses</option>
        <option value="applied">Applied</option>
        <option value="contacted">Contacted</option>
        <option value="screening">Screening</option>
        <option value="shortlisted">Shortlisted</option>
        <option value="rejected">Rejected</option>
      </select>

      <select
        className={SELECT_CLS}
        value={filters.min_experience ?? ""}
        onChange={(e) =>
          patch({
            min_experience: e.target.value ? Number(e.target.value) : undefined,
          })
        }
      >
        <option value="">Any experience</option>
        <option value="2">2+ yrs</option>
        <option value="5">5+ yrs</option>
        <option value="8">8+ yrs</option>
        <option value="10">10+ yrs</option>
      </select>

      <select
        className={SELECT_CLS}
        value={
          filters.willing_to_relocate === undefined
            ? ""
            : String(filters.willing_to_relocate)
        }
        onChange={(e) =>
          patch({
            willing_to_relocate:
              e.target.value === "" ? undefined : e.target.value === "true",
          })
        }
      >
        <option value="">Relocation: any</option>
        <option value="true">Willing</option>
        <option value="false">Not willing</option>
      </select>
    </div>
  );
}
