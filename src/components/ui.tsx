import { cn } from "@/lib/utils";
import type { CandidateStatus, Field } from "@/lib/types";

/** Status badge — accent reserved for active/definitive states. */
const STATUS_STYLE: Record<CandidateStatus, string> = {
  applied: "bg-hover text-secondary border-line",
  contacted: "bg-accent-soft text-accent border-accent/30",
  screening: "bg-amber-500/10 text-amber-400 border-amber-500/30",
  shortlisted: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
  rejected: "bg-red-500/10 text-red-400/80 border-red-500/25",
};

const STATUS_LABEL: Record<CandidateStatus, string> = {
  applied: "Applied",
  contacted: "Contacted",
  screening: "Screening",
  shortlisted: "Shortlisted",
  rejected: "Rejected",
};

export function StatusBadge({ status }: { status: CandidateStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded border px-2 py-0.5 text-2xs font-medium",
        STATUS_STYLE[status]
      )}
    >
      {STATUS_LABEL[status]}
    </span>
  );
}

const FIELD_LABEL: Record<Field, string> = {
  electrical: "Electrical",
  real_estate: "Real Estate",
  other: "Other",
};

export function FieldBadge({ field }: { field: Field }) {
  return (
    <span className="inline-flex items-center rounded border border-line bg-base px-2 py-0.5 font-mono text-2xs text-secondary">
      {FIELD_LABEL[field]}
    </span>
  );
}

export function Pill({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded border border-line bg-base px-2 py-0.5 font-mono text-2xs text-tertiary">
      {children}
    </span>
  );
}

export function EmptyState({
  title,
  hint,
  action,
}: {
  title: string;
  hint?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-20 text-center">
      <div className="h-8 w-8 rounded-md border border-line bg-surface" />
      <p className="text-sm font-medium text-secondary">{title}</p>
      {hint && <p className="max-w-xs text-xs text-tertiary">{hint}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
