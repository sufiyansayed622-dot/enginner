import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Auth gate.
 *  - Public:  /, /apply, /login, /api/applications, /api/upload, static assets
 *  - Gated :  /admin/**  and  every other /api/** (chat, candidates, jobs)
 * Unauthenticated access to gated routes -> redirect (pages) or 401 (api).
 */

const PUBLIC_API = ["/api/applications", "/api/upload"];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  let res = NextResponse.next({ request: { headers: req.headers } });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const isMock = !url || url.includes("YOUR-PROJECT") || url.includes("your-project");

  let user = null;

  if (isMock) {
    // In mock mode, assume the admin is signed in
    user = { email: "admin@yourdomain.com" };
  } else {
    const supabase = createServerClient(
      url,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return req.cookies.getAll();
          },
          setAll(
            cookiesToSet: { name: string; value: string; options?: any }[]
          ) {
            cookiesToSet.forEach(({ name, value, options }) =>
              res.cookies.set(name, value, options)
            );
          },
        },
      }
    );

    const { data } = await supabase.auth.getUser();
    user = data.user;
  }


  const isGatedPage = pathname.startsWith("/admin");
  const isApi = pathname.startsWith("/api");
  const isPublicApi = PUBLIC_API.some((p) => pathname.startsWith(p));
  const isGatedApi = isApi && !isPublicApi;

  if (!user && isGatedPage) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("redirect", pathname);
    return NextResponse.redirect(url);
  }

  if (!user && isGatedApi) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return res;
}

export const config = {
  matcher: ["/admin/:path*", "/api/:path*"],
};
