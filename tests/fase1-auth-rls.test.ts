import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  resolveRouteAccess,
  sanitizeRedirectPath,
} from "@/lib/supabase/middleware";
import {
  daftarSchema,
  mapAuthErrorMessage,
  masukSchema,
  resetPasswordSchema,
  ubahPasswordSchema,
} from "@/lib/validasi/auth";

describe("Fase 1: Validasi autentikasi (F-01)", () => {
  it("menerima input pendaftaran valid dan menolak password < 8 karakter", () => {
    expect(
      daftarSchema.safeParse({
        nama: "Budi Santoso",
        email: "budi@contoh.com",
        password: "password123",
      }).success
    ).toBe(true);

    const shortPw = daftarSchema.safeParse({
      nama: "Budi",
      email: "budi@contoh.com",
      password: "1234567",
    });
    expect(shortPw.success).toBe(false);
  });

  it("memvalidasi format email masuk dan reset password", () => {
    expect(
      masukSchema.safeParse({ email: "bukan-email", password: "abc" }).success
    ).toBe(false);
    expect(
      resetPasswordSchema.safeParse({ email: "user@belajarvibe.id" }).success
    ).toBe(true);
  });

  it("memvalidasi kecocokan konfirmasi ubah password", () => {
    expect(
      ubahPasswordSchema.safeParse({
        password: "passwordbaru123",
        konfirmasiPassword: "beda",
      }).success
    ).toBe(false);
    expect(
      ubahPasswordSchema.safeParse({
        password: "passwordbaru123",
        konfirmasiPassword: "passwordbaru123",
      }).success
    ).toBe(true);
  });

  it("memetakan pesan error Supabase ke pesan Bahasa Indonesia yang jelas", () => {
    expect(mapAuthErrorMessage("User already registered")).toContain(
      "sudah terdaftar"
    );
    expect(mapAuthErrorMessage("Invalid login credentials")).toContain("salah");
    expect(mapAuthErrorMessage("TypeError: fetch failed")).toContain(
      "NEXT_PUBLIC_SUPABASE_URL"
    );
    expect(mapAuthErrorMessage("Database error saving new user")).toContain(
      "0001_initial_schema.sql"
    );
  });
});

describe("Fase 1: Proteksi rute dan pencegahan open redirect", () => {
  it("membersihkan target redirect agar hanya mengizinkan path internal relatif", () => {
    expect(sanitizeRedirectPath("/kursus/dasar-vibe-coding?daftar=1")).toBe(
      "/kursus/dasar-vibe-coding?daftar=1"
    );
    expect(sanitizeRedirectPath("https://evil.example/phish")).toBe("/dasbor");
    expect(sanitizeRedirectPath("//evil.example")).toBe("/dasbor");
    expect(sanitizeRedirectPath("javascript:alert(1)")).toBe("/dasbor");
  });

  it("mengarahkan pengunjung belum login ke /masuk saat membuka rute terlindungi", () => {
    expect(
      resolveRouteAccess({
        pathname: "/dasbor",
        isAuthenticated: false,
        role: null,
      })
    ).toEqual({ action: "redirect", location: "/masuk?next=%2Fdasbor" });

    expect(
      resolveRouteAccess({
        pathname: "/belajar/dasar-vibe-coding/apa-itu-api",
        isAuthenticated: false,
        role: null,
      })
    ).toEqual({
      action: "redirect",
      location: "/masuk?next=%2Fbelajar%2Fdasar-vibe-coding%2Fapa-itu-api",
    });

    expect(
      resolveRouteAccess({
        pathname: "/admin",
        isAuthenticated: false,
        role: null,
      })
    ).toEqual({ action: "redirect", location: "/masuk?next=%2Fadmin" });
  });

  it("menolak pelajar yang mencoba membuka /admin dan mengizinkan admin", () => {
    expect(
      resolveRouteAccess({
        pathname: "/admin/kursus",
        isAuthenticated: true,
        role: "pelajar",
      })
    ).toEqual({
      action: "redirect",
      location: "/dasbor?error=akses_ditolak",
    });

    expect(
      resolveRouteAccess({
        pathname: "/admin/kursus",
        isAuthenticated: true,
        role: "admin",
      })
    ).toEqual({ action: "allow" });
  });
});

describe("Fase 1: Integritas migrasi SQL dan kebijakan RLS", () => {
  const schemaSql = fs.readFileSync(
    path.join(process.cwd(), "supabase/migrations/0001_initial_schema.sql"),
    "utf8"
  );
  const rlsSql = fs.readFileSync(
    path.join(process.cwd(), "supabase/migrations/0002_rls_and_functions.sql"),
    "utf8"
  );

  const tables = [
    "profiles",
    "courses",
    "modules",
    "lessons",
    "quizzes",
    "questions",
    "enrollments",
    "lesson_progress",
    "quiz_attempts",
    "submissions",
    "certificates",
  ];

  it("mengaktifkan RLS pada seluruh 11 tabel", () => {
    for (const table of tables) {
      expect(rlsSql).toContain(`ALTER TABLE public.${table} ENABLE ROW LEVEL SECURITY;`);
    }
  });

  it("membuat seluruh indeks wajib pada Bagian 9 PRD dan bebas constraint DEFERRABLE", () => {
    expect(schemaSql).toContain("ON public.enrollments (user_id)");
    expect(schemaSql).toContain("ON public.lesson_progress (user_id)");
    expect(schemaSql).toContain("ON public.lessons (module_id, urutan)");
    expect(schemaSql).toContain("ON public.modules (course_id, urutan)");
    expect(schemaSql).toContain("ON public.certificates (kode)");
    expect(schemaSql).not.toMatch(/\bDEFERRABLE\b/i);
  });

  it("melindungi kunci jawaban soal dan privasi verifikasi sertifikat", () => {
    expect(rlsSql).toContain('CREATE POLICY "questions_admin_all"');
    expect(rlsSql).not.toMatch(/ON public\.questions\s+FOR\s+SELECT/i);
    expect(rlsSql).toContain("CREATE OR REPLACE FUNCTION public.get_quiz_questions");
    const quizFnBlock = rlsSql.split("CREATE OR REPLACE FUNCTION public.get_quiz_questions")[1]?.split("$$;")[0] ?? "";
    expect(quizFnBlock).not.toContain("jawaban_benar");
    expect(rlsSql).toContain("CREATE OR REPLACE FUNCTION public.verify_certificate");
    expect(rlsSql).not.toContain("email");
    expect(rlsSql).toContain("GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO service_role");
    expect(rlsSql).toContain("REVOKE ALL ON public.questions FROM anon, authenticated");
  });
});
