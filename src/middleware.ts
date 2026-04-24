import createIntlMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";
import { NextRequest, NextResponse } from "next/server";

const intlMiddleware = createIntlMiddleware(routing);

const PUBLIC_PATHS = ["/login", "/forgot-password", "/reset-password"];

function isPublicPath(pathname: string): boolean {
  const strippedPath = pathname.replace(/^\/(fr|ar|en)/, "") || "/";
  return PUBLIC_PATHS.some(
    (p) => strippedPath === p || strippedPath.startsWith(p + "/"),
  );
}

export default function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Let intl middleware handle locale detection first
  const response = intlMiddleware(request);

  // Skip auth check for public paths
  if (isPublicPath(pathname)) {
    return response;
  }

  // Check for session cookie
  const sessionCookie = request.cookies.get("hrm_session");
  if (!sessionCookie?.value) {
    const locale =
      routing.locales.find((l) => pathname.startsWith(`/${l}`)) ||
      routing.defaultLocale;
    const loginUrl = new URL(`/${locale}/login`, request.url);
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Validate session: cookie is "base64payload.hmacSignature"
  try {
    const parts = sessionCookie.value.split(".");
    if (parts.length !== 2) throw new Error("malformed");

    const [encoded] = parts;
    const payload = JSON.parse(
      Buffer.from(encoded, "base64").toString("utf-8"),
    );
    if (payload.expiresAt && Date.now() > payload.expiresAt) {
      const locale =
        routing.locales.find((l) => pathname.startsWith(`/${l}`)) ||
        routing.defaultLocale;
      const loginUrl = new URL(`/${locale}/login`, request.url);
      const res = NextResponse.redirect(loginUrl);
      res.cookies.delete("hrm_session");
      return res;
    }
  } catch {
    const locale =
      routing.locales.find((l) => pathname.startsWith(`/${l}`)) ||
      routing.defaultLocale;
    const loginUrl = new URL(`/${locale}/login`, request.url);
    const res = NextResponse.redirect(loginUrl);
    res.cookies.delete("hrm_session");
    return res;
  }

  return response;
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
