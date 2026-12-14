import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { createOptionalClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

export type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];

export interface AuthenticatedSession {
  userId: string;
  email: string;
  profile: ProfileRow;
}

/**
 * Mengambil pengguna yang sedang login beserta profilnya (atau null jika belum login / env belum siap).
 */
export const getCurrentUser = cache(
  async (): Promise<AuthenticatedSession | null> => {
    await connection();
    const supabase = await createOptionalClient();
    if (!supabase) return null;

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return null;

    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    if (!profile) {
      return {
        userId: user.id,
        email: user.email ?? "",
        profile: {
          id: user.id,
          nama:
            (user.user_metadata?.nama as string | undefined) ??
            user.email?.split("@")[0] ??
            "Pelajar",
          role: "pelajar",
          created_at: new Date().toISOString(),
        },
      };
    }

    return {
      userId: user.id,
      email: user.email ?? "",
      profile,
    };
  }
);

/**
 * Memastikan permintaan berasal dari pengguna yang sudah login.
 */
export async function requireAuth(
  nextPath = "/dasbor"
): Promise<AuthenticatedSession> {
  const session = await getCurrentUser();
  if (!session) {
    redirect(`/masuk?next=${encodeURIComponent(nextPath)}`);
  }
  return session;
}

/**
 * Memastikan permintaan berasal dari pengguna dengan peran admin.
 */
export async function requireAdmin(): Promise<AuthenticatedSession> {
  const session = await requireAuth("/admin");
  if (session.profile.role !== "admin") {
    redirect("/dasbor?error=akses_ditolak");
  }
  return session;
}

