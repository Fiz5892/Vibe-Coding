import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { MarkdownRenderer } from "@/components/markdown/markdown-renderer";
import {
  canAccessLesson,
  filterCourses,
  flattenCourseLessons,
  getLessonNeighbors,
} from "@/lib/layanan/kursus-utils";
import { FALLBACK_COURSES } from "@/lib/layanan/seed-fallback";

describe("Fase 2: Katalog & Hak Akses Materi (F-02 & F-03)", () => {
  it("menyembunyikan kursus berstatus draf dari katalog dan menyaring pencarian", () => {
    const published = filterCourses(FALLBACK_COURSES);
    expect(published.map((c) => c.slug)).toEqual(["dasar-vibe-coding"]);

    const searchMiss = filterCourses(FALLBACK_COURSES, "flutter");
    expect(searchMiss).toHaveLength(0);

    const searchHit = filterCourses(FALLBACK_COURSES, "vibe", "Pemula");
    expect(searchHit).toHaveLength(1);
  });

  it("menghitung urutan materi lintas modul (Sebelumnya dan Berikutnya)", () => {
    const course = FALLBACK_COURSES[0];
    const flat = flattenCourseLessons(course.modules);
    expect(flat).toHaveLength(3);

    // Materi ke-2 (akhir modul 1) -> next harus masuk ke materi pertama modul 2
    const neighbors = getLessonNeighbors(course.modules, flat[1].id);
    expect(neighbors.prev?.id).toBe(flat[0].id);
    expect(neighbors.next?.id).toBe(flat[2].id);
  });

  it("melarang pelajar yang belum terdaftar membuka materi non-pratinjau", () => {
    expect(
      canAccessLesson({
        isPublishedCourse: true,
        isPreviewLesson: false,
        isEnrolled: false,
        isAdmin: false,
      })
    ).toBe(false);

    expect(
      canAccessLesson({
        isPublishedCourse: true,
        isPreviewLesson: true,
        isEnrolled: false,
        isAdmin: false,
      })
    ).toBe(true);

    expect(
      canAccessLesson({
        isPublishedCourse: false,
        isPreviewLesson: true,
        isEnrolled: true,
        isAdmin: false,
      })
    ).toBe(false);

    expect(
      canAccessLesson({
        isPublishedCourse: false,
        isPreviewLesson: false,
        isEnrolled: false,
        isAdmin: true,
      })
    ).toBe(true);
  });
});

describe("Fase 2: Keamanan Render Markdown (Anti-XSS)", () => {
  it("menghapus tag script, event handler berbahaya, dan tautan javascript:", () => {
    const maliciousMd = [
      "# Materi Aman",
      "",
      "<script>alert('xss')</script>",
      "",
      '<img src="x" onerror="alert(1)" alt="uji" />',
      "",
      "[Klik bahaya](javascript:alert('xss'))",
      "",
      "```ts",
      "const pesan = 'halo';",
      "```",
    ].join("\n");

    const html = renderToStaticMarkup(
      React.createElement(MarkdownRenderer, { content: maliciousMd })
    );

    expect(html).toContain("Materi Aman");
    expect(html).toContain("Salin");
    expect(html).not.toContain("<script");
    expect(html).not.toContain("onerror");
    expect(html).not.toContain("javascript:");
  });
});

