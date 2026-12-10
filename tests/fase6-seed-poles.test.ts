import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";

describe("Fase 6: Integritas seed.sql Dasar Vibe Coding", () => {
  const seedSql = fs.readFileSync(
    path.join(process.cwd(), "supabase/seed.sql"),
    "utf8"
  );

  it("memuat kursus Dasar Vibe Coding lengkap dengan 6 modul, 32 materi, 6 kuis, dan 48 soal", () => {
    const courseInserts = seedSql.match(/INSERT INTO public\.courses\b/g) ?? [];
    const moduleInserts = seedSql.match(/INSERT INTO public\.modules\b/g) ?? [];
    const lessonInserts = seedSql.match(/INSERT INTO public\.lessons\b/g) ?? [];
    const quizInserts = seedSql.match(/INSERT INTO public\.quizzes\b/g) ?? [];
    const questionInserts =
      seedSql.match(/INSERT INTO public\.questions\b/g) ?? [];

    expect(courseInserts).toHaveLength(1);
    expect(moduleInserts).toHaveLength(6);
    expect(lessonInserts).toHaveLength(32);
    expect(quizInserts).toHaveLength(6);
    expect(questionInserts).toHaveLength(48);
  });

  it("menggunakan ON CONFLICT DO NOTHING di setiap INSERT agar konten admin tidak tertimpa", () => {
    const totalInserts = (seedSql.match(/INSERT INTO public\./g) ?? []).length;
    const totalNoOverwrite = (
      seedSql.match(/ON CONFLICT DO NOTHING;/g) ?? []
    ).length;

    expect(totalInserts).toBe(1 + 6 + 32 + 6 + 48);
    expect(totalNoOverwrite).toBe(totalInserts);
  });
});

describe("Fase 6: SEO metadata dasar", () => {
  it("mengatur robots.txt dan sitemap.xml dengan rute yang tepat", () => {
    const r = robots();
    const rule = Array.isArray(r.rules) ? r.rules[0] : r.rules;
    expect(rule?.disallow).toContain("/admin");
    expect(rule?.disallow).toContain("/dasbor");

    const sm = sitemap();
    expect(sm.length).toBeGreaterThanOrEqual(2);
  });
});

