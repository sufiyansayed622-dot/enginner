import Link from "next/link";
import { redirect } from "next/navigation";
import { createServerSupabase } from "@/lib/supabase/server";
import { SignOutButton } from "@/components/SignOutButton";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?redirect=/admin");

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-line bg-base/80 backdrop-blur">
        <div className="flex h-12 items-center justify-between px-5">
          <div className="flex items-center gap-6">
            <Link href="/admin" className="flex items-center gap-2">
              <div className="h-5 w-5 rounded bg-accent" />
              <span className="text-sm font-semibold tracking-tight text-primary">
                UAE Talent
              </span>
              <span className="rounded border border-line px-1.5 py-0.5 font-mono text-2xs text-tertiary">
                admin
              </span>
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-2xs text-tertiary sm:inline">
              {user.email}
            </span>
            <SignOutButton />
          </div>
        </div>
      </header>
      {children}
    </div>
  );
}
