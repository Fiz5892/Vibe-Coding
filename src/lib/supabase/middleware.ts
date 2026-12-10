import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database, UserRole } from "@/types/database";
import { getSupabasePublicEnv } from "./env";

const AUTH_REQUIRED_PREFIXES = ["/dasbor", "/belajar", "/kuis", "/proyek"];
const ADMIN_PREFIX = "/admin";
const AUTH_PAGES = ["/masuk", "/daftar"];

/**
 * Memastikan path tujuan redirect aman (hanya path relatif internal).
 */
export function sanitizeRedirectPath(
  candidate: string | null | undefined,
  fallback = "/dasbor"
): string {
  if (!candidate) return fallback;
  const trimmed = candidate.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return fallback;
  }
  try {
    const parsed = new URL(trimmed, "http://localhost");
    if (parsed.origin !== "http://localhost") {
      return fallback;
    }
    return `${parsed.pathname}${parsed.search}`;
  } catch {
    return fallback;
  }
}

export interface RouteAccessInput {
  pathname: string;
  search?: string;
  isAuthenticated: boolean;
  role: UserRole | null;
}

export type RouteAccessDecision =
  | { action: "allow" }
  | { action: "redirect"; location: string };

/**
 * Menentukan keputusan akses rute berdasarkan status autentikasi dan peran pengguna.
 */
export function resolveRouteAccess({
  pathname,
  search = "",
  isAuthenticated,
  role,
}: RouteAccessInput): RouteAccessDecision {
  const isAdminRoute =
    pathname === ADMIN_PREFIX || pathname.startsWith(`${ADMIN_PREFIX}/`);
  const isLearnerRoute = AUTH_REQUIRED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  const isAuthPage = AUTH_PAGES.includes(pathname);

  if (isAdminRoute) {
    if (!isAuthenticated) {
      const next = encodeURIComponent(`${pathname}${search}`);
      return { action: "redirect", location: `/masuk?next=${next}` };
    }
    if (role !== "admin") {
      return { action: "redirect", location: "/dasbor?error=akses_ditolak" };
    }
    return { action: "allow" };
  }

  if (isLearnerRoute && !isAuthenticated) {
    const next = encodeURIComponent(`${pathname}${search}`);
    return { action: "redirect", location: `/masuk?next=${next}` };
  }

  if (isAuthPage && isAuthenticated) {
    return { action: "redirect", location: "/dasbor" };
  }

  return { action: "allow" };
}

/**
 * Menyegarkan sesi Supabase dan melindungi rute aplikasi pada level proxy.
 */
export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const env = getSupabasePublicEnv();
  const { pathname, search } = request.nextUrl;

  if (!env) {
    const decision = resolveRouteAccess({
      pathname,
      search,
      isAuthenticated: false,
      role: null,
    });
    if (decision.action === "redirect") {
      return NextResponse.redirect(new URL(decision.location, request.url));
    }
    return supabaseResponse;
  }

  const supabase = createServerClient<Database>(env.url, env.anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  let role: UserRole | null = null;
  if (user) {
    const isAdminRoute =
      pathname === ADMIN_PREFIX || pathname.startsWith(`${ADMIN_PREFIX}/`);
    if (isAdminRoute) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();
      role = profile?.role ?? "pelajar";
    } else {
      role = "pelajar";
    }
  }

  const decision = resolveRouteAccess({
    pathname,
    search,
    isAuthenticated: Boolean(user),
    role,
  });

  if (decision.action === "redirect") {
    const redirectResponse = NextResponse.redirect(
      new URL(decision.location, request.url)
    );
    supabaseResponse.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie);
    });
    return redirectResponse;
  }

  return supabaseResponse;
}

