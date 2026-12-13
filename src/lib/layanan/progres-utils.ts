import { flattenCourseLessons, type ModuleWithLessons } from "./kursus-utils";

/**
 * Menghitung persentase progres kursus (0 sampai 100).
 */
export function calculateProgressPercentage(
  completedCount: number,
  totalLessons: number
): number {
  if (totalLessons <= 0 || completedCount <= 0) return 0;
  const clamped = Math.min(completedCount, totalLessons);
  return Math.round((clamped / totalLessons) * 100);
}

/**
 * Menghitung progres penyelesaian untuk satu modul/bab tertentu.
 */
export function calculateModuleProgress(
  lessons: ReadonlyArray<{ id: string }>,
  completedLessonIds: Iterable<string>
): { completed: number; total: number; percentage: number } {
  const total = lessons.length;
  if (total === 0) {
    return { completed: 0, total: 0, percentage: 0 };
  }
  const completedSet =
    completedLessonIds instanceof Set
      ? completedLessonIds
      : new Set(completedLessonIds);
  const completed = lessons.filter((lesson) =>
    completedSet.has(lesson.id)
  ).length;
  return {
    completed,
    total,
    percentage: calculateProgressPercentage(completed, total),
  };
}

/**
 * Menentukan slug materi lanjutan (materi pertama yang belum selesai, atau materi terakhir jika semua selesai).
 */
export function findResumeLessonSlug(
  modules: ModuleWithLessons[],
  completedLessonIds: Iterable<string>
): string | null {
  const completedSet = new Set(completedLessonIds);
  const flat = flattenCourseLessons(modules);
  if (flat.length === 0) return null;

  const firstUnfinished = flat.find((lesson) => !completedSet.has(lesson.id));
  return firstUnfinished ? firstUnfinished.slug : flat[flat.length - 1].slug;
}

/**
 * Menghitung ID modul yang masih terkunci karena kuis modul sebelumnya belum lulus.
 */
export function getLockedModuleIds(
  modules: ModuleWithLessons[],
  passedQuizIds: Iterable<string>,
  modulBerurutan: boolean
): string[] {
  if (!modulBerurutan) return [];

  const passedSet = new Set(passedQuizIds);
  const sorted = [...modules].sort((a, b) => a.urutan - b.urutan);
  const locked: string[] = [];
  let blocked = false;

  for (const mod of sorted) {
    if (blocked) {
      locked.push(mod.id);
      continue;
    }
    if (mod.quiz_id && !passedSet.has(mod.quiz_id)) {
      blocked = true;
    }
  }

  return locked;
}

/**
 * Memeriksa apakah seluruh kuis pada kursus sudah lulus.
 */
export function areAllCourseQuizzesPassed(
  modules: ModuleWithLessons[],
  passedQuizIds: Iterable<string>
): boolean {
  const passedSet = new Set(passedQuizIds);
  return modules.every((mod) => !mod.quiz_id || passedSet.has(mod.quiz_id));
}

