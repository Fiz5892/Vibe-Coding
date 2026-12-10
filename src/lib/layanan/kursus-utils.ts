import type { CourseLevel } from "@/types/database";

export interface LessonSummary {
  id: string;
  module_id: string;
  slug: string;
  judul: string;
  urutan: number;
  estimasi_menit: number;
  pratinjau: boolean;
}

export interface ModuleWithLessons<TLesson extends LessonSummary = LessonSummary> {
  id: string;
  course_id: string;
  judul: string;
  urutan: number;
  quiz_id: string | null;
  quiz_judul: string | null;
  lessons: TLesson[];
}

export interface OrderedLessonItem extends LessonSummary {
  moduleJudul: string;
  moduleUrutan: number;
}

/**
 * Mengurutkan modul dan materi lalu meratakannya menjadi daftar berurutan.
 */
export function flattenCourseLessons(
  modules: ModuleWithLessons[]
): OrderedLessonItem[] {
  const sortedModules = [...modules].sort((a, b) => a.urutan - b.urutan);
  const result: OrderedLessonItem[] = [];

  for (const mod of sortedModules) {
    const sortedLessons = [...mod.lessons].sort((a, b) => a.urutan - b.urutan);
    for (const lesson of sortedLessons) {
      result.push({
        ...lesson,
        moduleJudul: mod.judul,
        moduleUrutan: mod.urutan,
      });
    }
  }

  return result;
}

/**
 * Mencari materi sebelumnya dan berikutnya berdasarkan urutan modul dan materi.
 */
export function getLessonNeighbors(
  modules: ModuleWithLessons[],
  currentLessonId: string
): {
  prev: OrderedLessonItem | null;
  next: OrderedLessonItem | null;
} {
  const flat = flattenCourseLessons(modules);
  const index = flat.findIndex((item) => item.id === currentLessonId);
  if (index === -1) {
    return { prev: null, next: null };
  }
  return {
    prev: index > 0 ? flat[index - 1] : null,
    next: index < flat.length - 1 ? flat[index + 1] : null,
  };
}

/**
 * Menentukan apakah pengguna berhak membuka isi materi (F-02 & F-03).
 */
export function canAccessLesson(params: {
  isPublishedCourse: boolean;
  isPreviewLesson: boolean;
  isEnrolled: boolean;
  isAdmin: boolean;
}): boolean {
  if (params.isAdmin) return true;
  if (!params.isPublishedCourse) return false;
  return params.isPreviewLesson || params.isEnrolled;
}

/**
 * Menyaring daftar kursus berdasarkan kata kunci dan level.
 */
export function filterCourses<
  T extends { judul: string; deskripsi: string; level: CourseLevel; status: string },
>(courses: T[], query?: string, level?: string): T[] {
  const q = query?.trim().toLowerCase() ?? "";
  const lv = level?.trim() ?? "";

  return courses.filter((course) => {
    if (course.status !== "terbit") return false;
    if (lv === "Pemula" || lv === "Menengah") {
      if (course.level !== lv) return false;
    }
    if (q) {
      const matchTitle = course.judul.toLowerCase().includes(q);
      const matchDesc = course.deskripsi.toLowerCase().includes(q);
      if (!matchTitle && !matchDesc) return false;
    }
    return true;
  });
}

