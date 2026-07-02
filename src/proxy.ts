import { NextRequest, NextResponse } from "next/server";
import { decrypt } from "@/lib/session";

// Routes where authenticated users should be redirected to their home page
const AUTH_ONLY_ROUTES = ["/login", "/signup"];

// Routes accessible to anyone, including authenticated users (no redirect)
const PUBLIC_ROUTES = ["/", "/shop"];

type RouteRule = {
  prefix: string;
  allowedRoles: string[];
};

const PROTECTED_ROUTES: RouteRule[] = [
  { prefix: "/admin", allowedRoles: ["ADMIN"] },
  { prefix: "/pos", allowedRoles: ["STAFF", "ADMIN"] },
  { prefix: "/dashboard", allowedRoles: ["CUSTOMER", "STAFF", "ADMIN"] },
  { prefix: "/orders", allowedRoles: ["CUSTOMER", "STAFF", "ADMIN"] },
  { prefix: "/cart", allowedRoles: ["CUSTOMER", "STAFF", "ADMIN"] },
  { prefix: "/checkout", allowedRoles: ["CUSTOMER", "STAFF", "ADMIN"] },
  { prefix: "/account", allowedRoles: ["CUSTOMER", "STAFF", "ADMIN"] },
];

function getRoleHome(role: string): string {
  if (role === "ADMIN") return "/admin";
  if (role === "STAFF") return "/pos";
  return "/dashboard";
}

export async function proxy(request: NextRequest): Promise<NextResponse> {
  const { pathname } = request.nextUrl;

  const sessionCookie = request.cookies.get("session")?.value;
  const session = await decrypt(sessionCookie);

  const isAuthOnlyRoute = AUTH_ONLY_ROUTES.some(
    (r) => pathname === r || pathname.startsWith(`${r}/`)
  );

  const isPublicRoute = PUBLIC_ROUTES.some(
    (r) => pathname === r || pathname.startsWith(`${r}/`)
  );

  if (isAuthOnlyRoute) {
    if (session?.userId && session.role) {
      return NextResponse.redirect(
        new URL(getRoleHome(session.role), request.url)
      );
    }
    return NextResponse.next();
  }

  if (isPublicRoute) {
    return NextResponse.next();
  }

  const matchedRule = PROTECTED_ROUTES.find(
    (rule) =>
      pathname === rule.prefix || pathname.startsWith(`${rule.prefix}/`)
  );

  if (!matchedRule) {
    return NextResponse.next();
  }

  if (!session?.userId) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (!matchedRule.allowedRoles.includes(session.role)) {
    return NextResponse.redirect(
      new URL(getRoleHome(session.role), request.url)
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
