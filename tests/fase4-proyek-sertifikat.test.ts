import { describe, expect, it } from "vitest";
import { canSubmitFinalProject } from "@/lib/layanan/proyek";
import {
  generateCertificateCode,
  toPublicCertificateView,
} from "@/lib/layanan/sertifikat-utils";
import {
  reviewSubmissionSchema,
  submitProjectSchema,
} from "@/lib/validasi/proyek";

describe("Fase 4: Validasi Proyek Akhir (F-06)", () => {
  const validCourseId = "00000000-0000-4000-8000-000000000101";

  it("memvalidasi tautan repositori dan demo dengan Zod serta menolak URL tidak valid", () => {
    expect(
      submitProjectSchema.safeParse({
        courseId: validCourseId,
        courseSlug: "dasar-vibe-coding",
        tautanRepo: "https://github.com/pelajar/todo-app",
        tautanDemo: "https://todo-app.vercel.app",
        catatan: "Sudah diuji login dan CRUD",
      }).success
    ).toBe(true);

    expect(
      submitProjectSchema.safeParse({
        courseId: validCourseId,
        courseSlug: "dasar-vibe-coding",
        tautanRepo: "bukan-url",
        tautanDemo: "https://todo-app.vercel.app",
      }).success
    ).toBe(false);

    expect(
      submitProjectSchema.safeParse({
        courseId: validCourseId,
        courseSlug: "dasar-vibe-coding",
        tautanRepo: "javascript:alert(1)",
        tautanDemo: "https://todo-app.vercel.app",
      }).success
    ).toBe(false);
  });

  it("memvalidasi penilaian admin dan syarat pengiriman proyek", () => {
    expect(
      reviewSubmissionSchema.safeParse({
        submissionId: validCourseId,
        status: "diterima",
        ulasan: "Aplikasi berjalan baik dan fitur lengkap.",
      }).success
    ).toBe(true);

    expect(
      canSubmitFinalProject({
        isEnrolled: true,
        completedLessons: 5,
        totalLessons: 6,
        allQuizzesPassed: true,
      })
    ).toBe(false);

    expect(
      canSubmitFinalProject({
        isEnrolled: true,
        completedLessons: 6,
        totalLessons: 6,
        allQuizzesPassed: true,
      })
    ).toBe(true);
  });
});

describe("Fase 4: Sertifikat dan Privasi Verifikasi (F-07)", () => {
  it("menghasilkan kode sertifikat 12 karakter acak yang unik dan tidak berurutan", () => {
    const generated = new Set<string>();
    for (let i = 0; i < 100; i += 1) {
      const code = generateCertificateCode(12);
      expect(code).toMatch(/^[A-Z2-9]{12}$/);
      generated.add(code);
    }
    expect(generated.size).toBe(100);
  });

  it("hanya mengekspos nama, kursus, dan tanggal terbit pada tampilan verifikasi publik", () => {
    const rawRow = {
      nama: "Siti Aminah",
      kursus: "Dasar Vibe Coding",
      terbit_at: "2026-12-10T10:00:00Z",
      email: "rahasia@contoh.com",
      user_id: "user-123",
    };

    const view = toPublicCertificateView(rawRow);
    expect(view).toEqual({
      nama: "Siti Aminah",
      kursus: "Dasar Vibe Coding",
      terbitAt: "2026-12-10T10:00:00Z",
    });
    expect(Object.keys(view)).toEqual(["nama", "kursus", "terbitAt"]);
  });
});

