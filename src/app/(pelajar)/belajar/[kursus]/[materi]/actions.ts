"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/layanan/auth";
import { flattenCourseLessons, type ModuleWithLessons } from "@/lib/layanan/kursus-utils";
import {
  findResumeLessonSlug,
  getLockedLessonIds,
} from "@/lib/layanan/progres-utils";
import { sanitizeRedirectPath } from "@/lib/supabase/middleware";
import { createOptionalClient } from "@/lib/supabase/server";
import { markLessonCompleteSchema } from "@/lib/validasi/kuis";

export async function markLessonCompleteAction(formData: FormData) {
  const parsed = markLessonCompleteSchema.safeParse({
    lessonId: formData.get("lessonId"),
    courseSlug: formData.get("courseSlug"),
    nextHref: formData.get("nextHref") || undefined,
  });

  if (!parsed.success) {
    redirect("/dasbor");
  }

  const session = await getCurrentUser();
  if (!session) {
    redirect("/masuk");
  }

  const supabase = await createOptionalClient();
  if (supabase) {
    const isAdmin = session.profile.role === "admin";
    const { data: course } = await supabase
      .from("courses")
      .select("id, slug, status, modul_berurutan")
      .eq("slug", parsed.data.courseSlug)
      .maybeSingle();

    if (!course || (course.status !== "terbit" && !isAdmin)) {
      redirect("/dasbor");
    }

    const [{ data: enrollment }, { data: modulesRaw }] = await Promise.all([
      supabase
        .from("enrollments")
        .select("id")
        .eq("user_id", session.userId)
        .eq("course_id", course.id)
        .maybeSingle(),
      supabase
        .from("modules")
        .select(
          "id, course_id, judul, urutan, quizzes(id, judul), lessons(id, module_id, slug, judul, urutan, estimasi_menit, pratinjau)"
        )
        .eq("course_id", course.id)
        .order("urutan", { ascending: true }),
    ]);

    if (!enrollment && !isAdmin) {
      redirect(`/kursus/${course.slug}?perluDaftar=1`);
    }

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

    const flat = flattenCourseLessons(modules);
    const targetExists = flat.some((l) => l.id === parsed.data.lessonId);
    if (!targetExists) {
      redirect(`/kursus/${course.slug}`);
    }

    if (course.modul_berurutan && !isAdmin) {
      const allLessonIds = flat.map((l) => l.id);
      const quizIds = modules
        .map((m) => m.quiz_id)
        .filter((id): id is string => Boolean(id));

      const [{ data: progressRows }, { data: attemptRows }] = await Promise.all([
        allLessonIds.length
          ? supabase
              .from("lesson_progress")
              .select("lesson_id")
              .eq("user_id", session.userId)
              .in("lesson_id", allLessonIds)
          : Promise.resolve({ data: [] }),
        quizIds.length
          ? supabase
              .from("quiz_attempts")
              .select("quiz_id")
              .eq("user_id", session.userId)
              .in("quiz_id", quizIds)
              .eq("lulus", true)
          : Promise.resolve({ data: [] }),
      ]);

      const completedLessonIds = (progressRows ?? []).map((r) => r.lesson_id);
      const passedQuizIds = Array.from(
        new Set((attemptRows ?? []).map((r) => r.quiz_id))
      );
      const lockedLessonIds = getLockedLessonIds(
        modules,
        completedLessonIds,
        passedQuizIds,
        course.modul_berurutan
      );

      if (lockedLessonIds.includes(parsed.data.lessonId)) {
        const resumeSlug = findResumeLessonSlug(modules, completedLessonIds);
        redirect(
          resumeSlug
            ? `/belajar/${course.slug}/${resumeSlug}`
            : `/kursus/${course.slug}`
        );
      }
    }

    await supabase.from("lesson_progress").upsert(
      {
        user_id: session.userId,
        lesson_id: parsed.data.lessonId,
      },
      { onConflict: "user_id,lesson_id", ignoreDuplicates: true }
    );
  }

  revalidatePath("/dasbor");
  revalidatePath(`/belajar/${parsed.data.courseSlug}`);

  if (parsed.data.nextHref) {
    redirect(sanitizeRedirectPath(parsed.data.nextHref, "/dasbor"));
  }
}

