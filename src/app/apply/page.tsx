import { IntakeForm } from "@/components/IntakeForm";

/**
 * Follow-up / ad-funnel application page. Reached from email links
 * (?candidate_id=&job_id=) or LinkedIn/Meta lead ads (?source=linkedin).
 */
export default function ApplyPage({
  searchParams,
}: {
  searchParams: { source?: string };
}) {
  const source = searchParams.source || "email";
  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <div className="mb-8 text-center">
        <span className="label">UAE Engineering Opportunity</span>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-primary">
          Complete your application
        </h1>
        <p className="mt-2 text-sm text-secondary">
          A few details so our team can match you to the right role.
        </p>
      </div>
      <IntakeForm source={source} />
    </main>
  );
}
