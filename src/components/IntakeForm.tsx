"use client";

import { useState } from "react";
import { Upload, CheckCircle2, Loader2 } from "lucide-react";

type FormState = {
  full_name: string;
  email: string;
  whatsapp: string;
  field: string;
  years_experience: string;
  current_location: string;
  current_role: string;
  willing_to_relocate: boolean;
  availability_timeline: string;
  consent_given: boolean;
};

const INITIAL: FormState = {
  full_name: "",
  email: "",
  whatsapp: "",
  field: "electrical",
  years_experience: "",
  current_location: "",
  current_role: "",
  willing_to_relocate: true,
  availability_timeline: "immediate",
  consent_given: false,
};

const CONSENT_TEXT =
  "I agree to be contacted about UAE job opportunities and consent to the processing of my data for recruitment purposes.";

export function IntakeForm({ source = "direct" }: { source?: string }) {
  const [form, setForm] = useState<FormState>(INITIAL);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!form.consent_given) {
      setError("Please provide consent to continue.");
      return;
    }
    setSubmitting(true);

    try {
      let resume_url: string | null = null;
      if (file) {
        setUploading(true);
        const fd = new FormData();
        fd.append("file", file);
        const up = await fetch("/api/upload", { method: "POST", body: fd });
        const upJson = await up.json();
        setUploading(false);
        if (!up.ok) throw new Error(upJson.error || "Upload failed");
        resume_url = upJson.url;
      }

      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          years_experience: Number(form.years_experience) || 0,
          resume_url,
          source_channel: source,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Submission failed");
      setDone(true);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
      setUploading(false);
    }
  }

  if (done) {
    return (
      <div className="card flex flex-col items-center gap-3 px-8 py-16 text-center">
        <CheckCircle2 className="h-10 w-10 text-emerald-400" strokeWidth={1.5} />
        <h3 className="text-lg font-semibold text-primary">Application received</h3>
        <p className="max-w-sm text-sm text-secondary">
          Thank you. Our team will review your profile and reach out if there is a
          match for a UAE role.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="card space-y-5 p-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Full name *">
          <input
            required
            className="field-input"
            value={form.full_name}
            onChange={(e) => set("full_name", e.target.value)}
            placeholder="Rahul Sharma"
          />
        </Field>
        <Field label="Email *">
          <input
            required
            type="email"
            className="field-input"
            value={form.email}
            onChange={(e) => set("email", e.target.value)}
            placeholder="you@example.com"
          />
        </Field>
        <Field label="WhatsApp number">
          <input
            className="field-input"
            value={form.whatsapp}
            onChange={(e) => set("whatsapp", e.target.value)}
            placeholder="+91 98xxxxxxx"
          />
        </Field>
        <Field label="Field *">
          <select
            className="field-input"
            value={form.field}
            onChange={(e) => set("field", e.target.value)}
          >
            <option value="electrical">Electrical Engineering</option>
            <option value="real_estate">Real Estate</option>
            <option value="other">Other</option>
          </select>
        </Field>
        <Field label="Years of experience">
          <input
            type="number"
            min={0}
            className="field-input"
            value={form.years_experience}
            onChange={(e) => set("years_experience", e.target.value)}
            placeholder="5"
          />
        </Field>
        <Field label="Current role">
          <input
            className="field-input"
            value={form.current_role}
            onChange={(e) => set("current_role", e.target.value)}
            placeholder="Electrical Design Engineer"
          />
        </Field>
        <Field label="Current location">
          <input
            className="field-input"
            value={form.current_location}
            onChange={(e) => set("current_location", e.target.value)}
            placeholder="Pune, MH"
          />
        </Field>
        <Field label="Availability">
          <select
            className="field-input"
            value={form.availability_timeline}
            onChange={(e) => set("availability_timeline", e.target.value)}
          >
            <option value="immediate">Immediate</option>
            <option value="1 month">Within 1 month</option>
            <option value="2 months">Within 2 months</option>
            <option value="3 months">Within 3 months</option>
            <option value="6 months">6+ months</option>
          </select>
        </Field>
      </div>

      {/* relocate toggle */}
      <label className="flex cursor-pointer items-center justify-between rounded-md border border-line bg-base px-3 py-2.5">
        <span className="text-sm text-secondary">Willing to relocate to the UAE</span>
        <span
          onClick={() => set("willing_to_relocate", !form.willing_to_relocate)}
          className={`relative h-5 w-9 rounded-full transition-colors ${
            form.willing_to_relocate ? "bg-accent" : "bg-line-strong"
          }`}
        >
          <span
            className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-transform ${
              form.willing_to_relocate ? "translate-x-4" : "translate-x-0.5"
            }`}
          />
        </span>
      </label>

      {/* resume drop */}
      <Field label="Resume (PDF / DOC, max 8MB)">
        <label className="flex cursor-pointer items-center gap-3 rounded-md border border-dashed border-line-strong bg-base px-3 py-4 text-sm text-secondary transition-colors hover:border-accent hover:text-primary">
          <Upload className="h-4 w-4" strokeWidth={1.5} />
          {file ? (
            <span className="text-primary">{file.name}</span>
          ) : (
            <span className="text-tertiary">Click to upload your resume</span>
          )}
          <input
            type="file"
            accept=".pdf,.doc,.docx"
            className="hidden"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
        </label>
      </Field>

      {/* consent */}
      <label className="flex items-start gap-3 rounded-md border border-line bg-base p-3">
        <input
          type="checkbox"
          checked={form.consent_given}
          onChange={(e) => set("consent_given", e.target.checked)}
          className="mt-0.5 h-4 w-4 accent-accent"
        />
        <span className="text-xs leading-relaxed text-secondary">{CONSENT_TEXT}</span>
      </label>

      {error && (
        <p className="rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="btn-primary w-full"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            {uploading ? "Uploading resume…" : "Submitting…"}
          </>
        ) : (
          "Submit application"
        )}
      </button>
    </form>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="label">{label}</span>
      {children}
    </label>
  );
}
