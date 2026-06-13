import Link from "next/link";
import { IntakeForm } from "@/components/IntakeForm";
import { ArrowUpRight, Building2, Zap } from "lucide-react";

export default function LandingPage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      {/* nav */}
      <nav className="mb-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-6 w-6 rounded bg-accent" />
          <span className="text-sm font-semibold tracking-tight text-primary">
            UAE Talent
          </span>
        </div>
        <Link
          href="/login"
          className="text-xs font-medium text-secondary transition-colors hover:text-primary"
        >
          Admin login
        </Link>
      </nav>

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
        {/* hero */}
        <div className="flex flex-col justify-center">
          <span className="label mb-4">India → UAE · Engineering Careers</span>
          <h1 className="text-4xl font-semibold leading-tight tracking-tight text-primary">
            Build your career in the UAE.
          </h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-secondary">
            We place experienced engineers from India into roles across the UAE in{" "}
            <span className="text-primary">Electrical Engineering</span> and{" "}
            <span className="text-primary">Real Estate</span>. Apply once — we match
            you to live openings and reach out directly.
          </p>

          <div className="mt-8 flex flex-col gap-3">
            <Feature
              icon={<Zap className="h-4 w-4 text-accent" strokeWidth={1.5} />}
              title="Electrical Engineering"
              desc="Power systems, MEP, controls, substations."
            />
            <Feature
              icon={<Building2 className="h-4 w-4 text-accent" strokeWidth={1.5} />}
              title="Real Estate"
              desc="Development, leasing, project & investment management."
            />
          </div>

          <p className="mt-8 max-w-md text-2xs leading-relaxed text-tertiary">
            Your data is collected only with your consent and used solely to match you
            with UAE opportunities, in line with India&apos;s DPDP Act and UAE PDPL.
          </p>
        </div>

        {/* intake */}
        <div>
          <div className="mb-3 flex items-center gap-1.5 text-sm font-medium text-primary">
            Apply now
            <ArrowUpRight className="h-3.5 w-3.5 text-tertiary" />
          </div>
          <IntakeForm source="direct" />
        </div>
      </div>
    </main>
  );
}

function Feature({
  icon,
  title,
  desc,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-line bg-surface px-4 py-3">
      <div className="mt-0.5">{icon}</div>
      <div>
        <p className="text-sm font-medium text-primary">{title}</p>
        <p className="text-xs text-tertiary">{desc}</p>
      </div>
    </div>
  );
}
