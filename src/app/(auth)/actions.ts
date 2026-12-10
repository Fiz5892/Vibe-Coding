"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createOptionalClient } from "@/lib/supabase/server";
import { sanitizeRedirectPath } from "@/lib/supabase/middleware";
import {
  daftarSchema,
  mapAuthErrorMessage,
  masukSchema,
  resetPasswordSchema,
  ubahPasswordSchema,
} from "@/lib/validasi/auth";

export interface AuthActionState {
  error?: string;
  success?: string;
}

async function getOriginUrl(): Promise<string> {
  const headerStore = await headers();
  const origin = headerStore.get("origin");
  if (origin) return origin;
  const host = headerStore.get("x-forwarded-host") ?? headerStore.get("host");
  const proto = headerStore.get("x-forwarded-proto") ?? "http";
  return host ? `${proto}://${host}` : "http://localhost:3000";
}

export async function daftarAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const parsed = daftarSchema.safeParse({
    nama: formData.get("nama"),
    email: formData.get("email"),
    password: formData.get("password"),
    next: formData.get("next") ?? undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data tidak valid." };
  }

  const supabase = await createOptionalClient();
  if (!supabase) {
    return {
      error:
        "Layanan autentikasi belum terhubung. Lengkapi konfigurasi Supabase di .env.local.",
    };
  }

  const nextPath = sanitizeRedirectPath(parsed.data.next, "/dasbor");
  const origin = await getOriginUrl();

  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: {
        nama: parsed.data.nama,
      },
      emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
    },
  });

  if (error) {
    console.error("Supabase signUp error:", error.status, error.code, error.message);
    return { error: mapAuthErrorMessage(error.message) };
  }

  // Supabase mengembalikan user dengan identities kosong jika email sudah terdaftar dan proteksi enumerasi aktif
  if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
    return {
      error: "Email ini sudah terdaftar. Silakan masuk atau reset password.",
    };
  }

  if (data.session) {
    redirect(nextPath);
  }

  return {
    success:
      "Pendaftaran berhasil. Silakan periksa email Anda untuk tautan konfirmasi sebelum masuk.",
  };
}

export async function masukAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const parsed = masukSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    next: formData.get("next") ?? undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data tidak valid." };
  }

  const supabase = await createOptionalClient();
  if (!supabase) {
    return {
      error:
        "Layanan autentikasi belum terhubung. Lengkapi konfigurasi Supabase di .env.local.",
    };
  }

  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    console.error("Supabase signIn error:", error.status, error.code, error.message);
    return { error: mapAuthErrorMessage(error.message) };
  }

  const nextPath = sanitizeRedirectPath(parsed.data.next, "/dasbor");
  redirect(nextPath);
}

export async function keluarAction() {
  const supabase = await createOptionalClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  redirect("/");
}

export async function resetPasswordAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const parsed = resetPasswordSchema.safeParse({
    email: formData.get("email"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Email tidak valid." };
  }

  const supabase = await createOptionalClient();
  if (!supabase) {
    return {
      error:
        "Layanan autentikasi belum terhubung. Lengkapi konfigurasi Supabase di .env.local.",
    };
  }

  const origin = await getOriginUrl();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${origin}/auth/callback?next=${encodeURIComponent("/reset-password?mode=update")}`,
  });

  if (error) {
    console.error("Supabase resetPassword error:", error.status, error.code, error.message);
    return { error: mapAuthErrorMessage(error.message) };
  }

  return {
    success:
      "Jika email terdaftar, kami telah mengirimkan tautan untuk mengatur ulang password Anda.",
  };
}

export async function ubahPasswordAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const parsed = ubahPasswordSchema.safeParse({
    password: formData.get("password"),
    konfirmasiPassword: formData.get("konfirmasiPassword"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Password tidak valid." };
  }

  const supabase = await createOptionalClient();
  if (!supabase) {
    return {
      error:
        "Layanan autentikasi belum terhubung. Lengkapi konfigurasi Supabase di .env.local.",
    };
  }

  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });

  if (error) {
    return { error: mapAuthErrorMessage(error.message) };
  }

  return {
    success: "Password berhasil diperbarui. Anda sekarang dapat melanjutkan ke dasbor.",
  };
}

