export interface SupabasePublicEnv {
  url: string;
  anonKey: string;
}

/**
 * Mengambil konfigurasi publik Supabase jika tersedia di environment.
 * Mengembalikan null bila belum diisi agar halaman publik tetap bisa tampil rapi.
 */
export function getSupabasePublicEnv(): SupabasePublicEnv | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (
    !url ||
    !anonKey ||
    url.includes("proyek-anda.supabase.co") ||
    anonKey.startsWith("kunci-")
  ) {
    return null;
  }

  return { url, anonKey };
}

/**
 * Memastikan konfigurasi publik Supabase tersedia atau melempar error jelas.
 */
export function requireSupabasePublicEnv(): SupabasePublicEnv {
  const env = getSupabasePublicEnv();
  if (!env) {
    throw new Error(
      "Konfigurasi Supabase belum lengkap. Isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY di .env.local."
    );
  }
  return env;
}

/**
 * Mengambil service role key khusus di server.
 */
export function requireSupabaseServiceRoleKey(): string {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!key) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY belum diisi di environment server."
    );
  }
  return key;
}

