import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

type PublicPlatformSettings = {
  maintenance_mode: boolean;
  registration_enabled: boolean;
};

export async function middleware(req: NextRequest) {
  let res = NextResponse.next({ request: req });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return res;

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll(items) {
        items.forEach(({ name, value }) => req.cookies.set(name, value));
        res = NextResponse.next({ request: req });
        items.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
      },
    },
  });
  await supabase.auth.getUser();

  // Only the explicitly public settings are read here. Fail open if the migration is not deployed.
  const { data: rawSettings, error } = await supabase.rpc("get_public_platform_settings").maybeSingle();
  const settings = rawSettings as PublicPlatformSettings | null;
  if (error || !settings) return res;

  const path = req.nextUrl.pathname;
  const isAdmin = path === "/admin" || path.startsWith("/admin/");
  const isAuth = path === "/login" || path.startsWith("/auth/");
  const isMaintenancePage = path === "/maintenance";
  const isRegistrationNotice = path === "/registration-disabled";

  const redirectWithCookies = (destination: string) => {
    const response = NextResponse.redirect(new URL(destination, req.url));
    res.cookies.getAll().forEach((cookie) => response.cookies.set(cookie));
    return response;
  };

  if (settings.maintenance_mode && !isAdmin && !isAuth && !isMaintenancePage) {
    return redirectWithCookies("/maintenance");
  }
  if (settings.maintenance_mode && isMaintenancePage) return res;
  if (!settings.registration_enabled && path === "/signup") {
    return redirectWithCookies("/registration-disabled");
  }
  if (isRegistrationNotice && !settings.registration_enabled) return res;
  if (isRegistrationNotice && settings.registration_enabled) {
    return redirectWithCookies("/");
  }
  return res;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
