import { createServerClient } from "@supabase/ssr";
import { createClient as createSupabaseJsClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import type { Database } from "@/types/database";
import {
  getSupabasePublicEnv,
  requireSupabasePublicEnv,
  requireSupabaseServiceRoleKey,
} from "./env";

/**
 * Membuat klien Supabase server yang terikat pada cookie sesi pengguna.
 */
export async function createClient() {
  const { url, anonKey } = requireSupabasePublicEnv();
  const cookieStore = await cookies();

  return createServerClient<Database>(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Dipanggil dari Server Component read-only; penyegaran cookie ditangani proxy.
        }
      },
    },
  });
}

/**
 * Mengembalikan klien Supabase server atau null jika env belum diisi.
 */
export async function createOptionalClient() {
  if (!getSupabasePublicEnv()) {
    return null;
  }
  return createClient();
}

/**
 * Klien publik tanpa cookie (stateless) untuk data silabus/katalog terbit yang boleh di-cache.
 */
export function createPublicStatelessClient() {
  const env = getSupabasePublicEnv();
  if (!env) return null;

  return createSupabaseJsClient<Database>(env.url, env.anonKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

/**
 * Klien admin dengan service role key (bypass RLS). HANYA untuk operasi server terotorisasi.
 */
export function createAdminClient() {
  const { url } = requireSupabasePublicEnv();
  const serviceRoleKey = requireSupabaseServiceRoleKey();

  return createSupabaseJsClient<Database>(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

