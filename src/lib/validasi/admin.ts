import { z } from "zod";

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export const slugSchema = z
  .string()
  .trim()
  .min(2, "Slug minimal 2 karakter.")
  .max(120, "Slug maksimal 120 karakter.")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug hanya boleh huruf kecil, angka, dan tanda hubung (-)."
  );

export const courseSchema = z.object({
  judul: z.string().trim().min(3, "Judul kursus minimal 3 karakter.").max(150),
  slug: slugSchema,
  deskripsi: z.string().trim().min(10, "Deskripsi minimal 10 karakter.").max(2000),
  level: z.enum(["Pemula", "Menengah"]),
  estimasiJam: z.coerce.number().int().min(1).max(500),
  apaDipelajari: z.string().trim().max(2000).default(""),
  prasyarat: z.string().trim().max(1000).default(""),
  status: z.enum(["draf", "terbit"]),
  modulBerurutan: z.boolean(),
});

export const moduleSchema = z.object({
  courseId: z.string().uuid(),
  judul: z.string().trim().min(2, "Judul modul minimal 2 karakter.").max(150),
});

export const lessonSchema = z.object({
  moduleId: z.string().uuid(),
  judul: z.string().trim().min(2, "Judul materi minimal 2 karakter.").max(150),
  slug: slugSchema,
  kontenMd: z.string().default(""),
  estimasiMenit: z.coerce.number().int().min(1).max(300),
  pratinjau: z.boolean(),
});

export const quizSchema = z.object({
  moduleId: z.string().uuid(),
  judul: z.string().trim().min(2, "Judul kuis minimal 2 karakter.").max(150),
  nilaiLulus: z.coerce.number().int().min(1).max(100),
});

export const questionSchema = z
  .object({
    quizId: z.string().uuid(),
    teks: z.string().trim().min(5, "Teks soal minimal 5 karakter.").max(1000),
    pilihan: z
      .array(z.string().trim().min(1, "Pilihan jawaban tidak boleh kosong."))
      .min(2, "Minimal 2 pilihan jawaban.")
      .max(6, "Maksimal 6 pilihan jawaban."),
    jawabanBenar: z.coerce.number().int().min(0),
    penjelasan: z.string().trim().max(1500).default(""),
  })
  .refine((d) => d.jawabanBenar < d.pilihan.length, {
    message: "Indeks jawaban benar melebihi jumlah pilihan.",
    path: ["jawabanBenar"],
  });

export const reorderSchema = z.object({
  id: z.string().uuid(),
  direction: z.enum(["up", "down"]),
});

/**
 * Menemukan pasangan item bertetangga untuk ditukar urutannya.
 */
export function findSwapPair<T extends { id: string; urutan: number }>(
  items: T[],
  targetId: string,
  direction: "up" | "down"
): { current: T; neighbor: T } | null {
  const sorted = [...items].sort((a, b) => a.urutan - b.urutan);
  const idx = sorted.findIndex((item) => item.id === targetId);
  if (idx === -1) return null;

  const neighborIdx = direction === "up" ? idx - 1 : idx + 1;
  if (neighborIdx < 0 || neighborIdx >= sorted.length) return null;

  return { current: sorted[idx], neighbor: sorted[neighborIdx] };
}

