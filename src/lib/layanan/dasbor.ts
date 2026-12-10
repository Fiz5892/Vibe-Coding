import { createOptionalClient } from "@/lib/supabase/server";
import type { CourseLevel } from "@/types/database";
import type { ModuleWithLessons } from "./kursus-utils";
import {
  calculateProgressPercentage,
  findResumeLessonSlug,
} from "./progres-utils";

export interface DashboardCourseProgress {
  courseId: string;
  slug: string;
  judul: string;
  level: CourseLevel;
  estimasiJam: number;
  completedLessons: number;
  totalLessons: number;
  progressPercent: number;
  resumeHref: string;
}

export interface DashboardCertificate {
  id: string;
  kode: string;
  kursusJudul: string;
  terbitAt: string;
}

export interface LearnerDashboardData {
  enrolledCourses: DashboardCourseProgress[];
  certificates: DashboardCertificate[];
}

export async function getLearnerDashboardData(
  userId: string
): Promise<LearnerDashboardData> {
  const supabase = await createOptionalClient();
  if (!supabase) {
    return { enrolledCourses: [], certificates: [] };
  }

  const [{ data: enrollments }, { data: progressRows }, { data: certRows }] =
    await Promise.all([
      supabase
        .from("enrollments")
        .select(
          "course_id, courses(id, slug, judul, level, estimasi_jam, status)"
        )
        .eq("user_id", userId)
        .order("created_at", { ascending: false }),
      supabase
        .from("lesson_progress")
        .select("lesson_id")
        .eq("user_id", userId),
      supabase
        .from("certificates")
        .select("id, kode, kursus_judul, terbit_at, courses(judul)")
        .eq("user_id", userId)
        .order("terbit_at", { ascending: false }),
    ]);

  const completedSet = new Set((progressRows ?? []).map((r) => r.lesson_id));
  const courseList = (enrollments ?? [])
    .map((e) => (Array.isArray(e.courses) ? e.courses[0] : e.courses))
    .filter((c): c is NonNullable<typeof c> => Boolean(c && c.status === "terbit"));

  const enrolledCourses: DashboardCourseProgress[] = [];

  if (courseList.length > 0) {
    const courseIds = courseList.map((c) => c.id);
    const { data: modulesRaw } = await supabase
      .from("modules")
      .select(
        "id, course_id, judul, urutan, lessons(id, module_id, slug, judul, urutan, estimasi_menit, pratinjau)"
      )
      .in("course_id", courseIds)
      .order("urutan", { ascending: true });

    for (const course of courseList) {
      const courseModules: ModuleWithLessons[] = (modulesRaw ?? [])
        .filter((m) => m.course_id === course.id)
        .map((mod) => ({
          id: mod.id,
          course_id: mod.course_id,
          judul: mod.judul,
          urutan: mod.urutan,
          quiz_id: null,
          quiz_judul: null,
          lessons: Array.isArray(mod.lessons)
            ? [...mod.lessons].sort((a, b) => a.urutan - b.urutan)
            : [],
        }));

      const allLessonIds = courseModules.flatMap((m) =>
        m.lessons.map((l) => l.id)
      );
      const completedCount = allLessonIds.filter((id) =>
        completedSet.has(id)
      ).length;
      const resumeSlug = findResumeLessonSlug(courseModules, completedSet);

      enrolledCourses.push({
        courseId: course.id,
        slug: course.slug,
        judul: course.judul,
        level: course.level,
        estimasiJam: course.estimasi_jam,
        completedLessons: completedCount,
        totalLessons: allLessonIds.length,
        progressPercent: calculateProgressPercentage(
          completedCount,
          allLessonIds.length
        ),
        resumeHref: resumeSlug
          ? `/belajar/${course.slug}/${resumeSlug}`
          : `/kursus/${course.slug}`,
      });
    }
  }

  const certificates: DashboardCertificate[] = (certRows ?? []).map((cert) => {
    const courseObj = Array.isArray(cert.courses)
      ? cert.courses[0]
      : cert.courses;
    return {
      id: cert.id,
      kode: cert.kode,
      kursusJudul:
        cert.kursus_judul || courseObj?.judul || "Kursus BelajarVibe",
      terbitAt: cert.terbit_at,
    };
  });

  return { enrolledCourses, certificates };
}

