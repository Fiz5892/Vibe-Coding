import { createAdminClient, createOptionalClient } from "@/lib/supabase/server";
import type { SubmissionStatus } from "@/types/database";
import { getCurrentUser } from "./auth";
import type { ModuleWithLessons } from "./kursus-utils";
import { areAllCourseQuizzesPassed } from "./progres-utils";
import { generateCertificateCode } from "./sertifikat-utils";

export interface SubmissionHistoryItem {
  id: string;
  tautan_repo: string;
  tautan_demo: string;
  catatan: string;
  status: SubmissionStatus;
  ulasan: string;
  created_at: string;
}

export interface ProjectPageData {
  course: {
    id: string;
    slug: string;
    judul: string;
  };
  eligible: boolean;
  canSubmitNow: boolean;
  completedLessons: number;
  totalLessons: number;
  passedQuizzes: number;
  totalQuizzes: number;
  submissions: SubmissionHistoryItem[];
  certificate: { kode: string; terbit_at: string } | null;
}

export function canSubmitFinalProject(params: {
  isEnrolled: boolean;
  completedLessons: number;
  totalLessons: number;
  allQuizzesPassed: boolean;
}): boolean {
  return (
    params.isEnrolled &&
    params.totalLessons > 0 &&
    params.completedLessons >= params.totalLessons &&
    params.allQuizzesPassed
  );
}

async function getCourseCompletionStatus(
  userId: string,
  courseId: string
): Promise<{
  isEnrolled: boolean;
  completedLessons: number;
  totalLessons: number;
  passedQuizzes: number;
  totalQuizzes: number;
  allQuizzesPassed: boolean;
}> {
  const supabase = await createOptionalClient();
  if (!supabase) {
    return {
      isEnrolled: false,
      completedLessons: 0,
      totalLessons: 0,
      passedQuizzes: 0,
      totalQuizzes: 0,
      allQuizzesPassed: false,
    };
  }

  const [{ data: enrollment }, { data: modulesRaw }] = await Promise.all([
    supabase
      .from("enrollments")
      .select("id")
      .eq("user_id", userId)
      .eq("course_id", courseId)
      .maybeSingle(),
    supabase
      .from("modules")
      .select("id, course_id, judul, urutan, quizzes(id), lessons(id)")
      .eq("course_id", courseId)
      .order("urutan", { ascending: true }),
  ]);

  if (!enrollment) {
    return {
      isEnrolled: false,
      completedLessons: 0,
      totalLessons: 0,
      passedQuizzes: 0,
      totalQuizzes: 0,
      allQuizzesPassed: false,
    };
  }

  const modules: ModuleWithLessons[] = (modulesRaw ?? []).map((mod) => {
    const quizObj = Array.isArray(mod.quizzes)
      ? mod.quizzes[0] ?? null
      : mod.quizzes ?? null;
    const lessonIds = Array.isArray(mod.lessons) ? mod.lessons : [];
    return {
      id: mod.id,
      course_id: mod.course_id,
      judul: mod.judul,
      urutan: mod.urutan,
      quiz_id: quizObj?.id ?? null,
      quiz_judul: null,
      lessons: lessonIds.map((l, idx) => ({
        id: l.id,
        module_id: mod.id,
        slug: "",
        judul: "",
        urutan: idx + 1,
        estimasi_menit: 5,
        pratinjau: false,
      })),
    };
  });

  const lessonIds = modules.flatMap((m) => m.lessons.map((l) => l.id));
  const quizIds = modules
    .map((m) => m.quiz_id)
    .filter((id): id is string => Boolean(id));

  const [{ data: progressRows }, { data: passedAttempts }] = await Promise.all([
    lessonIds.length
      ? supabase
          .from("lesson_progress")
          .select("lesson_id")
          .eq("user_id", userId)
          .in("lesson_id", lessonIds)
      : Promise.resolve({ data: [] }),
    quizIds.length
      ? supabase
          .from("quiz_attempts")
          .select("quiz_id")
          .eq("user_id", userId)
          .in("quiz_id", quizIds)
          .eq("lulus", true)
      : Promise.resolve({ data: [] }),
  ]);

  const passedSet = new Set((passedAttempts ?? []).map((a) => a.quiz_id));
  return {
    isEnrolled: true,
    completedLessons: (progressRows ?? []).length,
    totalLessons: lessonIds.length,
    passedQuizzes: passedSet.size,
    totalQuizzes: quizIds.length,
    allQuizzesPassed: areAllCourseQuizzesPassed(modules, passedSet),
  };
}

export async function getProjectPageData(courseSlug: string): Promise<
  | { status: "not_found" }
  | { status: "unauthenticated" }
  | { status: "not_enrolled"; courseSlug: string }
  | { status: "ok"; data: ProjectPageData }
> {
  const session = await getCurrentUser();
  if (!session) {
    return { status: "unauthenticated" };
  }

  const supabase = await createOptionalClient();
  if (!supabase) {
    return { status: "not_found" };
  }

  const { data: course } = await supabase
    .from("courses")
    .select("id, slug, judul, status")
    .eq("slug", courseSlug)
    .single();

  if (!course || (course.status !== "terbit" && session.profile.role !== "admin")) {
    return { status: "not_found" };
  }

  const completion = await getCourseCompletionStatus(session.userId, course.id);
  if (!completion.isEnrolled && session.profile.role !== "admin") {
    return { status: "not_enrolled", courseSlug: course.slug };
  }

  const [{ data: submissions }, { data: cert }] = await Promise.all([
    supabase
      .from("submissions")
      .select(
        "id, tautan_repo, tautan_demo, catatan, status, ulasan, created_at"
      )
      .eq("user_id", session.userId)
      .eq("course_id", course.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("certificates")
      .select("kode, terbit_at")
      .eq("user_id", session.userId)
      .eq("course_id", course.id)
      .maybeSingle(),
  ]);

  const submissionList = submissions ?? [];
  const latestStatus = submissionList[0]?.status;
  const eligible = canSubmitFinalProject(completion);
  const canSubmitNow =
    eligible && latestStatus !== "menunggu" && latestStatus !== "diterima";

  return {
    status: "ok",
    data: {
      course: {
        id: course.id,
        slug: course.slug,
        judul: course.judul,
      },
      eligible,
      canSubmitNow,
      completedLessons: completion.completedLessons,
      totalLessons: completion.totalLessons,
      passedQuizzes: completion.passedQuizzes,
      totalQuizzes: completion.totalQuizzes,
      submissions: submissionList,
      certificate: cert ?? null,
    },
  };
}

export async function createProjectSubmission(params: {
  userId: string;
  courseId: string;
  tautanRepo: string;
  tautanDemo: string;
  catatan: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const supabase = await createOptionalClient();
  if (!supabase) {
    return { ok: false, error: "Koneksi database belum dikonfigurasi." };
  }

  const completion = await getCourseCompletionStatus(
    params.userId,
    params.courseId
  );

  if (!canSubmitFinalProject(completion)) {
    return {
      ok: false,
      error:
        "Selesaikan seluruh materi dan lulus semua kuis modul sebelum mengirim proyek akhir.",
    };
  }

  const { data: latest } = await supabase
    .from("submissions")
    .select("status")
    .eq("user_id", params.userId)
    .eq("course_id", params.courseId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (latest?.status === "menunggu") {
    return {
      ok: false,
      error: "Pengiriman sebelumnya masih menunggu penilaian admin.",
    };
  }

  if (latest?.status === "diterima") {
    return {
      ok: false,
      error: "Proyek Anda pada kursus ini sudah diterima.",
    };
  }

  const { error } = await supabase.from("submissions").insert({
    user_id: params.userId,
    course_id: params.courseId,
    tautan_repo: params.tautanRepo,
    tautan_demo: params.tautanDemo,
    catatan: params.catatan,
    status: "menunggu",
    ulasan: "",
    reviewer_id: null,
  });

  if (error) {
    return { ok: false, error: "Gagal mengirim proyek. Coba lagi nanti." };
  }

  return { ok: true };
}

/**
 * Menilai kiriman proyek oleh admin dan menerbitkan sertifikat otomatis jika diterima.
 */
export async function reviewSubmissionAndIssueCertificate(params: {
  submissionId: string;
  reviewerId: string;
  status: "diterima" | "perlu_revisi";
  ulasan: string;
}): Promise<
  | { ok: true; certificateCode: string | null }
  | { ok: false; error: string }
> {
  const adminClient = createAdminClient();

  const { data: submission } = await adminClient
    .from("submissions")
    .select("id, user_id, course_id")
    .eq("id", params.submissionId)
    .single();

  if (!submission) {
    return { ok: false, error: "Pengiriman proyek tidak ditemukan." };
  }

  const { error: updateErr } = await adminClient
    .from("submissions")
    .update({
      status: params.status,
      ulasan: params.ulasan,
      reviewer_id: params.reviewerId,
    })
    .eq("id", submission.id);

  if (updateErr) {
    return { ok: false, error: "Gagal memperbarui status penilaian." };
  }

  if (params.status !== "diterima") {
    return { ok: true, certificateCode: null };
  }

  // Pastikan 1 pelajar maksimal 1 sertifikat per kursus
  const { data: existingCert } = await adminClient
    .from("certificates")
    .select("kode")
    .eq("user_id", submission.user_id)
    .eq("course_id", submission.course_id)
    .maybeSingle();

  if (existingCert) {
    return { ok: true, certificateCode: existingCert.kode };
  }

  const { data: course } = await adminClient
    .from("courses")
    .select("judul")
    .eq("id", submission.course_id)
    .single();

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const kode = generateCertificateCode(12);
    const { error: insertErr } = await adminClient.from("certificates").insert({
      user_id: submission.user_id,
      course_id: submission.course_id,
      kursus_judul: course?.judul ?? "Kursus BelajarVibe",
      kode,
    });

    if (!insertErr) {
      return { ok: true, certificateCode: kode };
    }
  }

  return {
    ok: false,
    error: "Status diterima tersimpan, tetapi gagal menerbitkan kode sertifikat.",
  };
}

