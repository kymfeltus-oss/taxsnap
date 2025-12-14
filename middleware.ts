import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

export async function middleware(request: NextRequest) {
  const response = NextResponse.next();

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    return response;
  }

  const supabase = createServerClient(url, key, {
    cookies: {
      get(name: string) {
        return request.cookies.get(name)?.value;
      },
      set(name: string, value: string, options: any) {
        response.cookies.set({ name, value, ...options });
      },
      remove(name: string, options: any) {
        response.cookies.set({ name, value: "", ...options, maxAge: 0 });
      },
    },
  });

  const { data } = await supabase.auth.getUser();

  const isAuthed = !!data.user;
  const pathname = request.nextUrl.pathname;

  const isProtected = pathname.startsWith("/dashboard");
  const isAuth = pathname.startsWith("/auth");

  if (isProtected && !isAuthed) {
    const u = request.nextUrl.clone();
    u.pathname = "/auth/sign-in";
    u.searchParams.set("next", pathname);
    return NextResponse.redirect(u);
  }

  if (isAuth && isAuthed && pathname !== "/auth/onboarding") {
    const u = request.nextUrl.clone();
    u.pathname = "/dashboard";
    return NextResponse.redirect(u);
  }

  return response;
}

export const config = {
  matcher: ["/dashboard/:path*", "/auth/:path*"],
};
