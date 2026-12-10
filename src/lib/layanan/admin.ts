import { createAdminClient } from "@/lib/supabase/server";
import type { SubmissionStatus } from "@/types/database";
import { getCurrentUser, type AuthenticatedSession } from "./auth";

/**
 * Memastikan pemanggil adalah admin terautentikasi di server (mengembalikan null atau error).
 */
export async function assertAdminSession(): Promise<AuthenticatedSession> {
  const session = await getCurrentUser();
  if (!session || session.profile.role !== "admin") {
    throw new Error("AKSES_DITOLAK_ADMIN");
  }
  return session;
}

export interface AdminCourseStat {
  courseId: string;
  judul: string;
  slug: string;
  status: string;
  enrollmentsCount: number;
  certificatesCount: number;
  passRatePercent: number;
}

export interface AdminSummaryData {
  totalUsers: number;
  totalCourses: number;
  pendingSubmissions: number;
  totalCertificates: number;
  courseStats: AdminCourseStat[];
}

export async function getAdminSummary(): Promise<AdminSummaryData> {
  await assertAdminSession();
  const admin = createAdminClient();

  const [
    { count: totalUsers },
    { data: courses },
    { data: enrollments },
    { data: certificates },
    { count: pendingSubmissions },
  ] = await Promise.all([
    admin.from("profiles").select("id", { count: "exact", head: true }),
    admin
      .from("courses")
      .select("id, judul, slug, status")
      .order("created_at", { ascending: true }),
    admin.from("enrollments").select("course_id"),
    admin.from("certificates").select("course_id"),
    admin
      .from("submissions")
      .select("id", { count: "exact", head: true })
      .eq("status", "menunggu"),
  ]);

  const enrollMap = new Map<string, number>();
  for (const e of enrollments ?? []) {
    enrollMap.set(e.course_id, (enrollMap.get(e.course_id) ?? 0) + 1);
  }

  const certMap = new Map<string, number>();
  for (const c of certificates ?? []) {
    if (c.course_id) {
      certMap.set(c.course_id, (certMap.get(c.course_id) ?? 0) + 1);
    }
  }

  const courseStats: AdminCourseStat[] = (courses ?? []).map((c) => {
    const enrolls = enrollMap.get(c.id) ?? 0;
    const certs = certMap.get(c.id) ?? 0;
    const passRatePercent =
      enrolls > 0 ? Math.min(100, Math.round((certs / enrolls) * 100)) : 0;
    return {
      courseId: c.id,
      judul: c.judul,
      slug: c.slug,
      status: c.status,
      enrollmentsCount: enrolls,
      certificatesCount: certs,
      passRatePercent,
    };
  });

  return {
    totalUsers: totalUsers ?? 0,
    totalCourses: (courses ?? []).length,
    pendingSubmissions: pendingSubmissions ?? 0,
    totalCertificates: (certificates ?? []).length,
    courseStats,
  };
}

export async function listAdminCourses() {
  await assertAdminSession();
  const admin = createAdminClient();
  const { data } = await admin
    .from("courses")
    .select("*, modules(id)")
    .order("created_at", { ascending: true });
  return data ?? [];
}

export async function getAdminCourseDetail(courseId: string) {
  await assertAdminSession();
  const admin = createAdminClient();
  const { data: course } = await admin
    .from("courses")
    .select("*")
    .eq("id", courseId)
    .single();
  if (!course) return null;

  const { data: modules } = await admin
    .from("modules")
    .select("*, lessons(id), quizzes(id, judul)")
    .eq("course_id", courseId)
    .order("urutan", { ascending: true });

  return { course, modules: modules ?? [] };
}

export async function getAdminModuleDetail(moduleId: string) {
  await assertAdminSession();
  const admin = createAdminClient();
  const { data: mod } = await admin
    .from("modules")
    .select("*, courses(id, judul, slug)")
    .eq("id", moduleId)
    .single();
  if (!mod) return null;

  const [{ data: lessons }, { data: quiz }] = await Promise.all([
    admin
      .from("lessons")
      .select("*")
      .eq("module_id", moduleId)
      .order("urutan", { ascending: true }),
    admin
      .from("quizzes")
      .select("*")
      .eq("module_id", moduleId)
      .maybeSingle(),
  ]);

  return {
    module: mod,
    lessons: lessons ?? [],
    quiz: quiz ?? null,
  };
}

export async function getAdminLessonDetail(lessonId: string) {
  await assertAdminSession();
  const admin = createAdminClient();
  const { data: lesson } = await admin
    .from("lessons")
    .select("*, modules(id, judul, course_id, courses(id, judul, slug))")
    .eq("id", lessonId)
    .single();
  return lesson ?? null;
}

export async function getAdminQuizDetail(quizId: string) {
  await assertAdminSession();
  const admin = createAdminClient();
  const { data: quiz } = await admin
    .from("quizzes")
    .select("*, modules(id, judul, course_id, courses(id, judul))")
    .eq("id", quizId)
    .single();
  if (!quiz) return null;

  const { data: questions } = await admin
    .from("questions")
    .select("*")
    .eq("quiz_id", quizId)
    .order("urutan", { ascending: true });

  return { quiz, questions: questions ?? [] };
}

export interface AdminSubmissionRow {
  id: string;
  tautan_repo: string;
  tautan_demo: string;
  catatan: string;
  status: SubmissionStatus;
  ulasan: string;
  created_at: string;
  pelajarNama: string;
  kursusJudul: string;
  kursusSlug: string;
}

export async function listAdminSubmissions(): Promise<AdminSubmissionRow[]> {
  await assertAdminSession();
  const admin = createAdminClient();
  const { data } = await admin
    .from("submissions")
    .select(
      "id, tautan_repo, tautan_demo, catatan, status, ulasan, created_at, profiles!submissions_user_id_fkey(nama), courses(judul, slug)"
    )
    .order("created_at", { ascending: false });

  return (data ?? []).map((row) => {
    const profileObj = Array.isArray(row.profiles)
      ? row.profiles[0]
      : row.profiles;
    const courseObj = Array.isArray(row.courses)
      ? row.courses[0]
      : row.courses;

    return {
      id: row.id,
      tautan_repo: row.tautan_repo,
      tautan_demo: row.tautan_demo,
      catatan: row.catatan,
      status: row.status,
      ulasan: row.ulasan,
      created_at: row.created_at,
      pelajarNama: profileObj?.nama ?? "Pelajar",
      kursusJudul: courseObj?.judul ?? "Kursus",
      kursusSlug: courseObj?.slug ?? "",
    };
  });
}

