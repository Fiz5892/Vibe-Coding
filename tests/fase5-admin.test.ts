import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  courseSchema,
  findSwapPair,
  questionSchema,
  slugify,
} from "@/lib/validasi/admin";

describe("Fase 5: Validasi Admin & Pengubahan Urutan (F-08)", () => {
  it("menghasilkan slug yang aman dan memvalidasi kursus", () => {
    expect(slugify("Dasar Vibe Coding 101!")).toBe("dasar-vibe-coding-101");

    expect(
      courseSchema.safeParse({
        judul: "Dasar Vibe Coding",
        slug: "dasar-vibe-coding",
        deskripsi: "Kursus pengenalan fundamental software untuk pemula.",
        level: "Pemula",
        estimasiJam: 12,
        apaDipelajari: "API; Database",
        prasyarat: "Browser",
        status: "terbit",
        modulBerurutan: true,
      }).success
    ).toBe(true);
  });

  it("menolak soal jika indeks jawaban benar di luar batas pilihan", () => {
    expect(
      questionSchema.safeParse({
        quizId: "00000000-0000-4000-8000-000000000101",
        teks: "Apa kepanjangan API?",
        pilihan: ["Application Programming Interface", "Auto Program Input"],
        jawabanBenar: 3,
        penjelasan: "Di luar indeks 0..1",
      }).success
    ).toBe(false);
  });

  it("menukar pasangan item saat urutan dinaikkan atau diturunkan", () => {
    const items = [
      { id: "a", urutan: 1 },
      { id: "b", urutan: 2 },
      { id: "c", urutan: 3 },
    ];

    expect(findSwapPair(items, "a", "up")).toBeNull();
    expect(findSwapPair(items, "c", "down")).toBeNull();

    const moveUp = findSwapPair(items, "b", "up");
    expect(moveUp?.current.id).toBe("b");
    expect(moveUp?.neighbor.id).toBe("a");

    const moveDown = findSwapPair(items, "b", "down");
    expect(moveDown?.current.id).toBe("b");
    expect(moveDown?.neighbor.id).toBe("c");
  });

  it("memastikan seluruh aksi server admin memanggil assertAdminSession()", () => {
    const actionsSource = fs.readFileSync(
      path.join(process.cwd(), "src/app/admin/actions.ts"),
      "utf8"
    );
    const exportedActions =
      actionsSource.match(/export async function \w+/g) ?? [];
    const adminChecks =
      actionsSource.match(/await assertAdminSession\(\)/g) ?? [];

    expect(exportedActions.length).toBeGreaterThanOrEqual(10);
    expect(adminChecks.length).toBe(exportedActions.length);
  });
});

