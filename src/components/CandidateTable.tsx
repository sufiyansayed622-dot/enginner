"use client";

import type { Candidate } from "@/lib/types";
import { StatusBadge, FieldBadge } from "@/components/ui";
import { timeAgo } from "@/lib/utils";
import { Check, Minus } from "lucide-react";

export function CandidateTable({
  candidates,
  onSelect,
  selectedId,
}: {
  candidates: Candidate[];
  onSelect: (c: Candidate) => void;
  selectedId?: string;
}) {
  return (
    <div className="overflow-hidden rounded-lg border border-line">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-line bg-surface">
            <Th>Candidate</Th>
            <Th>Field</Th>
            <Th className="text-right">Exp.</Th>
            <Th>Location</Th>
            <Th className="text-center">Relocate</Th>
            <Th>Status</Th>
            <Th className="text-right">Applied</Th>
          </tr>
        </thead>
        <tbody>
          {candidates.map((c) => (
            <tr
              key={c.id}
              onClick={() => onSelect(c)}
              className={`cursor-pointer border-b border-line/60 transition-colors hover:bg-hover ${
                selectedId === c.id ? "bg-hover" : ""
              }`}
            >
              <td className="px-4 py-2.5">
                <div className="font-medium text-primary">{c.full_name}</div>
                <div className="text-2xs text-tertiary">{c.email}</div>
              </td>
              <td className="px-4 py-2.5">
                <FieldBadge field={c.field} />
              </td>
              <td className="px-4 py-2.5 text-right font-mono text-secondary">
                {c.years_experience}y
              </td>
              <td className="px-4 py-2.5 text-secondary">
                {c.current_location ?? "—"}
              </td>
              <td className="px-4 py-2.5 text-center">
                {c.willing_to_relocate ? (
                  <Check className="mx-auto h-4 w-4 text-emerald-400" />
                ) : (
                  <Minus className="mx-auto h-4 w-4 text-tertiary" />
                )}
              </td>
              <td className="px-4 py-2.5">
                <StatusBadge status={c.status} />
              </td>
              <td className="px-4 py-2.5 text-right font-mono text-2xs text-tertiary">
                {timeAgo(c.created_at)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Th({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <th
      className={`px-4 py-2.5 text-left text-2xs font-medium uppercase tracking-wider text-tertiary ${className}`}
    >
      {children}
    </th>
  );
}
