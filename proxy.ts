import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Refreshes the Supabase session cookie on admin and member-portal routes (Server Components can't
// write cookies). This is not the authorization check: every admin page and action
// re-checks the user and permissions server-side, and RLS backs them in the database.
export async function proxy(request: NextRequest) {
  // Only the public homepage is available in production.
  if (process.env.NODE_ENV === "production") {
    return new NextResponse(null, { status: 404 });
  }

  // Account pages do not need a session refresh in development.
  if (request.nextUrl.pathname.startsWith("/cuenta")) return NextResponse.next();

  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
          Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
        },
      },
    },
  );

  // Do not run code between createServerClient and getClaims (session refresh).
  const { data } = await supabase.auth.getClaims();

  const { pathname } = request.nextUrl;
  const portal = pathname === "/socio" || pathname.startsWith("/socio/");
  const isPublic = portal
    ? pathname.startsWith("/socio/entrar")
    : pathname.startsWith("/admin/login") || pathname.startsWith("/admin/sin-acceso");
  if (!data?.claims && !isPublic) {
    const url = request.nextUrl.clone();
    url.pathname = portal ? "/socio/entrar" : "/admin/login";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/socio/:path*", "/cuenta/:path*"],
};
