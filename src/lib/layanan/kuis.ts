import { createAdminClient, createOptionalClient } from "@/lib/supabase/server";
import { getCurrentUser } from "./auth";
import {
  gradeQuizSubmission,
  shuffleChoices,
  type QuizGradingResult,
  type QuizQuestionPublic,
  type QuizQuestionSecret,
} from "./kuis-utils";
import type { ModuleWithLessons } from "./kursus-utils";
import { getLockedModuleIds, getLockedQuizIds } from "./progres-utils";

export interface QuizAttemptSummary {
  id: string;
  skor: number;
  lulus: boolean;
  created_at: string;
}

export interface QuizPageData {
  quiz: {
    id: string;
    judul: string;
    nilai_lulus: number;
    module_id: string;
  };
  course: {
    id: string;
    slug: string;
    judul: string;
  };
  moduleJudul: string;
  questions: QuizQuestionPublic[];
  attempts: QuizAttemptSummary[];
  hasPassedBefore: boolean;
  nextLessonHref: string | null;
  backToLessonHref: string;
}

async function loadCourseStructureForQuiz(quizId: string) {
  const supabase = await createOptionalClient();
  if (!supabase) return null;

  const { data: quiz } = await supabase
    .from("quizzes")
    .select("id, judul, nilai_lulus, module_id")
    .eq("id", quizId)
    .single();

  if (!quiz) return null;

  const { data: moduleRow } = await supabase
    .from("modules")
    .select("id, course_id, judul, urutan")
    .eq("id", quiz.module_id)
    .single();

  if (!moduleRow) return null;

  const { data: course } = await supabase
    .from("courses")
    .select("id, slug, judul, status, modul_berurutan")
    .eq("id", moduleRow.course_id)
    .single();

  if (!course) return null;

  const { data: modulesRaw } = await supabase
    .from("modules")
    .select(
      "id, course_id, judul, urutan, quizzes(id, judul), lessons(id, module_id, slug, judul, urutan, estimasi_menit, pratinjau)"
    )
    .eq("course_id", course.id)
    .order("urutan", { ascending: true });

  const modules: ModuleWithLessons[] = (modulesRaw ?? []).map((mod) => {
    const quizObj = Array.isArray(mod.quizzes)
      ? mod.quizzes[0] ?? null
      : mod.quizzes ?? null;
    const lessons = Array.isArray(mod.lessons)
      ? [...mod.lessons].sort((a, b) => a.urutan - b.urutan)
      : [];
    return {
      id: mod.id,
      course_id: mod.course_id,
      judul: mod.judul,
      urutan: mod.urutan,
      quiz_id: quizObj?.id ?? null,
      quiz_judul: quizObj?.judul ?? null,
      lessons,
    };
  });

  return { supabase, quiz, moduleRow, course, modules };
}

export async function getQuizPageData(quizId: string): Promise<
  | { status: "not_found" }
  | { status: "unauthenticated" }
  | { status: "not_enrolled"; courseSlug: string }
  | { status: "locked"; courseSlug: string; backHref: string }
  | { status: "ok"; data: QuizPageData }
> {
  const session = await getCurrentUser();
  if (!session) {
    return { status: "unauthenticated" };
  }

  const loaded = await loadCourseStructureForQuiz(quizId);
  if (!loaded) {
    return { status: "not_found" };
  }

  const { supabase, quiz, moduleRow, course, modules } = loaded;
  const isAdmin = session.profile.role === "admin";
  if (course.status !== "terbit" && !isAdmin) {
    return { status: "not_found" };
  }

  const { data: enrollment } = await supabase
    .from("enrollments")
    .select("id")
    .eq("user_id", session.userId)
    .eq("course_id", course.id)
    .maybeSingle();

  if (!enrollment && !isAdmin) {
    return { status: "not_enrolled", courseSlug: course.slug };
  }

  const quizIds = modules
    .map((m) => m.quiz_id)
    .filter((id): id is string => Boolean(id));

  const currentModuleIndex = modules.findIndex((m) => m.id === moduleRow.id);
  const currentModule = modules[currentModuleIndex];
  const currentModuleLessonIds =
    currentModule?.lessons.map((lesson) => lesson.id) ?? [];

  const [{ data: attemptsAll }, { data: progressRows }] = await Promise.all([
    quizIds.length
      ? supabase
          .from("quiz_attempts")
          .select("id, quiz_id, skor, lulus, created_at")
          .eq("user_id", session.userId)
          .in("quiz_id", quizIds)
          .order("created_at", { ascending: false })
      : Promise.resolve({ data: [] }),
    !isAdmin && course.modul_berurutan && currentModuleLessonIds.length
      ? supabase
          .from("lesson_progress")
          .select("lesson_id")
          .eq("user_id", session.userId)
          .in("lesson_id", currentModuleLessonIds)
      : Promise.resolve({ data: [] }),
  ]);

  const passedQuizIds = (attemptsAll ?? [])
    .filter((a) => a.lulus)
    .map((a) => a.quiz_id);
  const completedLessonIds = (progressRows ?? []).map((r) => r.lesson_id);

  if (!isAdmin) {
    const lockedModuleIds = getLockedModuleIds(
      modules,
      passedQuizIds,
      course.modul_berurutan
    );
    const lockedQuizIds = getLockedQuizIds(
      modules,
      completedLessonIds,
      passedQuizIds,
      course.modul_berurutan
    );

    if (lockedModuleIds.includes(moduleRow.id) || lockedQuizIds.includes(quiz.id)) {
      const completedSet = new Set(completedLessonIds);
      const firstUnfinishedInModule = currentModule?.lessons.find(
        (lesson) => !completedSet.has(lesson.id)
      );
      const fallbackSlug =
        firstUnfinishedInModule?.slug ?? modules[0]?.lessons[0]?.slug;
      return {
        status: "locked",
        courseSlug: course.slug,
        backHref: fallbackSlug
          ? `/belajar/${course.slug}/${fallbackSlug}`
          : `/kursus/${course.slug}`,
      };
    }
  }

  // Ambil soal TANPA jawaban_benar lewat fungsi RPC aman get_quiz_questions
  const { data: rpcQuestions } = await supabase.rpc("get_quiz_questions", {
    p_quiz_id: quiz.id,
  });

  const questions: QuizQuestionPublic[] = (rpcQuestions ?? []).map((q) => ({
    id: q.id,
    quiz_id: q.quiz_id,
    teks: q.teks,
    pilihan: shuffleChoices(Array.isArray(q.pilihan) ? q.pilihan : []),
    urutan: q.urutan,
  }));

  const currentAttempts: QuizAttemptSummary[] = (attemptsAll ?? [])
    .filter((a) => a.quiz_id === quiz.id)
    .map(({ id, skor, lulus, created_at }) => ({ id, skor, lulus, created_at }));

  const nextModule =
    currentModuleIndex >= 0 ? modules[currentModuleIndex + 1] : undefined;
  const nextLessonSlug = nextModule?.lessons[0]?.slug ?? null;
  const backLessonSlug =
    currentModule?.lessons[currentModule.lessons.length - 1]?.slug ??
    modules[0]?.lessons[0]?.slug ??
    null;

  return {
    status: "ok",
    data: {
      quiz,
      course: {
        id: course.id,
        slug: course.slug,
        judul: course.judul,
      },
      moduleJudul: moduleRow.judul,
      questions,
      attempts: currentAttempts,
      hasPassedBefore: currentAttempts.some((a) => a.lulus),
      nextLessonHref: nextLessonSlug
        ? `/belajar/${course.slug}/${nextLessonSlug}`
        : `/proyek/${course.slug}`,
      backToLessonHref: backLessonSlug
        ? `/belajar/${course.slug}/${backLessonSlug}`
        : `/kursus/${course.slug}`,
    },
  };
}

export async function gradeAndRecordQuizAttempt(params: {
  quizId: string;
  userId: string;
  isAdmin: boolean;
  answers: Record<string, number>;
}): Promise<
  | { ok: false; error: string }
  | { ok: true; result: QuizGradingResult; courseSlug: string }
> {
  const loaded = await loadCourseStructureForQuiz(params.quizId);
  if (!loaded) {
    return { ok: false, error: "Kuis tidak ditemukan." };
  }

  const { supabase, quiz, moduleRow, course, modules } = loaded;
  if (course.status !== "terbit" && !params.isAdmin) {
    return { ok: false, error: "Kuis belum tersedia." };
  }

  const { data: enrollment } = await supabase
    .from("enrollments")
    .select("id")
    .eq("user_id", params.userId)
    .eq("course_id", course.id)
    .maybeSingle();

  if (!enrollment && !params.isAdmin) {
    return { ok: false, error: "Anda belum terdaftar di kursus ini." };
  }

  if (!params.isAdmin && course.modul_berurutan) {
    const quizIds = modules
      .map((m) => m.quiz_id)
      .filter((id): id is string => Boolean(id));
    const { data: attemptsAll } = quizIds.length
      ? await supabase
          .from("quiz_attempts")
          .select("quiz_id, lulus")
          .eq("user_id", params.userId)
          .in("quiz_id", quizIds)
      : { data: [] };
    const passedQuizIds = (attemptsAll ?? [])
      .filter((a) => a.lulus)
      .map((a) => a.quiz_id);
    const lockedIds = getLockedModuleIds(modules, passedQuizIds, true);
    if (lockedIds.includes(moduleRow.id)) {
      return {
        ok: false,
        error: "Selesaikan kuis modul sebelumnya terlebih dahulu.",
      };
    }
  }

  // Ambil kunci jawaban hanya di server lewat service role
  const adminClient = createAdminClient();
  const { data: secretQuestions, error: qError } = await adminClient
    .from("questions")
    .select("id, quiz_id, teks, pilihan, jawaban_benar, penjelasan, urutan")
    .eq("quiz_id", quiz.id)
    .order("urutan", { ascending: true });

  if (qError || !secretQuestions || secretQuestions.length === 0) {
    return { ok: false, error: "Soal kuis belum tersedia." };
  }

  const typedQuestions: QuizQuestionSecret[] = secretQuestions.map((q) => ({
    id: q.id,
    quiz_id: q.quiz_id,
    teks: q.teks,
    pilihan: Array.isArray(q.pilihan) ? q.pilihan : [],
    jawaban_benar: q.jawaban_benar,
    penjelasan: q.penjelasan,
    urutan: q.urutan,
  }));

  const result = gradeQuizSubmission({
    questions: typedQuestions,
    answersByQuestionId: params.answers,
    nilaiLulus: quiz.nilai_lulus,
  });

  const { error: insertError } = await adminClient
    .from("quiz_attempts")
    .insert({
      user_id: params.userId,
      quiz_id: quiz.id,
      skor: result.skor,
      lulus: result.lulus,
      jawaban: params.answers,
    });

  if (insertError) {
    return { ok: false, error: "Gagal menyimpan hasil kuis." };
  }

  return { ok: true, result, courseSlug: course.slug };
}

