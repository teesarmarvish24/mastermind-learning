import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/** Accounts and admin pages. Everything else can be read without logging in. */
const PRIVATE = /^\/(?:(learning|scaleup|simulation-mastery)\/(?:portal|manage|modules)|admin)(?:\/|$)/;

/** Keeps the session fresh and sends signed-out visitors to the log-in page of the organisation they wanted. Each private page checks again itself. */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(all) {
        for (const { name, value } of all) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of all) response.cookies.set(name, value, options);
      },
    },
  });
  // getUser() verifies the session with Supabase; getSession() would trust the cookie.
  const { data: { user } } = await supabase.auth.getUser();
  const path = request.nextUrl.pathname, wanted = path.match(PRIVATE);
  if (!wanted || user) return response;
  const to = new URL(`/${wanted[1] ?? "learning"}/login`, request.url);
  to.searchParams.set("redirectedFrom", path);
  const redirect = NextResponse.redirect(to);
  for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie);
  return redirect;
}

// Public pages are made ahead of time and need no session, so they are left alone.
export const config = { matcher: ["/:site(learning|scaleup|simulation-mastery)/:part(portal|manage|plans|join|modules)/:rest*", "/admin/:rest*"] };
