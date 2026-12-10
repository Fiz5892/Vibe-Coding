import { z } from "zod";

const httpUrlSchema = z
  .string()
  .trim()
  .url("Tautan harus berupa URL yang valid (contoh: https://...).")
  .refine(
    (val) => val.startsWith("https://") || val.startsWith("http://"),
    "Tautan harus diawali dengan https:// atau http://."
  );

export const submitProjectSchema = z.object({
  courseId: z.string().uuid("ID kursus tidak valid."),
  courseSlug: z.string().min(1),
  tautanRepo: httpUrlSchema,
  tautanDemo: httpUrlSchema,
  catatan: z
    .string()
    .trim()
    .max(2000, "Catatan maksimal 2000 karakter.")
    .optional()
    .default(""),
});

export const reviewSubmissionSchema = z.object({
  submissionId: z.string().uuid("ID pengiriman tidak valid."),
  status: z.enum(["diterima", "perlu_revisi"]),
  ulasan: z
    .string()
    .trim()
    .min(3, "Ulasan wajib diisi minimal 3 karakter.")
    .max(2000, "Ulasan maksimal 2000 karakter."),
});

