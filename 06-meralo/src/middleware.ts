import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";
import {
  getSessionSecret,
  JWT_AUDIENCE,
  JWT_ISSUER,
  SESSION_COOKIE,
} from "./lib/session";

const PROTECTED_PREFIXES = ["/dashboard", "/quotations", "/customers", "/business", "/settings"];
const AUTH_PAGES = ["/login", "/register"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE)?.value;

  let authed = false;
  if (token) {
    try {
      await jwtVerify(token, getSessionSecret(), {
        issuer: JWT_ISSUER,
        audience: JWT_AUDIENCE,
      });
      authed = true;
    } catch {
      authed = false;
    }
  }

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (isProtected && !authed) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  if (authed && AUTH_PAGES.includes(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
