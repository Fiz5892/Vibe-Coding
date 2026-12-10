import { z } from "zod";

export const daftarSchema = z.object({
  nama: z
    .string()
    .trim()
    .min(2, "Nama minimal 2 karakter.")
    .max(100, "Nama maksimal 100 karakter."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Format email tidak valid."),
  password: z
    .string()
    .min(8, "Password minimal 8 karakter.")
    .max(128, "Password terlalu panjang."),
  next: z.string().optional(),
});

export const masukSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Format email tidak valid."),
  password: z.string().min(1, "Password wajib diisi."),
  next: z.string().optional(),
});

export const resetPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Format email tidak valid."),
});

export const ubahPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, "Password baru minimal 8 karakter.")
      .max(128, "Password terlalu panjang."),
    konfirmasiPassword: z.string().min(1, "Konfirmasi password wajib diisi."),
  })
  .refine((data) => data.password === data.konfirmasiPassword, {
    message: "Konfirmasi password tidak cocok.",
    path: ["konfirmasiPassword"],
  });

export function mapAuthErrorMessage(rawMessage: string): string {
  const lower = rawMessage.toLowerCase();

  if (
    lower.includes("already registered") ||
    lower.includes("already been registered") ||
    lower.includes("user already exists")
  ) {
    return "Email ini sudah terdaftar. Silakan masuk atau reset password.";
  }

  if (lower.includes("invalid login credentials")) {
    return "Email atau password salah. Periksa kembali data Anda.";
  }

  if (lower.includes("email not confirmed")) {
    return "Email belum dikonfirmasi. Silakan cek kotak masuk email Anda.";
  }

  if (lower.includes("rate limit") || lower.includes("too many requests")) {
    return "Terlalu banyak percobaan. Tunggu beberapa saat lalu coba lagi.";
  }

  if (lower.includes("fetch failed") || lower.includes("enotfound")) {
    return "Gagal terhubung ke server Supabase. Periksa NEXT_PUBLIC_SUPABASE_URL di .env Anda.";
  }

  if (lower.includes("invalid api key") || lower.includes("apikey")) {
    return "Kunci API Supabase tidak valid. Periksa konfigurasi .env Anda.";
  }

  if (lower.includes("database error saving new user")) {
    return "Gagal membuat profil pengguna baru. Pastikan migrasi 0001_initial_schema.sql sudah dijalankan.";
  }

  if (lower.includes("signup is disabled")) {
    return "Pendaftaran akun baru sedang dinonaktifkan di pengaturan Supabase Auth.";
  }

  if (lower.includes("email") && lower.includes("invalid")) {
    return "Alamat email tidak valid atau ditolak. Gunakan alamat email aktif yang valid.";
  }

  if (lower.includes("password")) {
    return "Password belum memenuhi syarat keamanan (minimal 8 karakter).";
  }

  return "Terjadi kendala autentikasi. Silakan coba lagi.";
}

