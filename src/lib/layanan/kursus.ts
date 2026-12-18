import type { SupabaseClient } from "@supabase/supabase-js";
import { unstable_cache } from "next/cache";
import { cache } from "react";
import {
  createOptionalClient,
  createPublicStatelessClient,
} from "@/lib/supabase/server";
import type { CourseLevel, CourseStatus, Database } from "@/types/database";
import { getCurrentUser } from "./auth";
import {
  canAccessLesson,
  filterCourses,
  flattenCourseLessons,
  getLessonNeighbors,
  type LessonSummary,
  type ModuleWithLessons,
  type OrderedLessonItem,
} from "./kursus-utils";
import {
  findResumeLessonSlug,
  getLockedLessonIds,
  getLockedModuleIds,
  getLockedQuizIds,
} from "./progres-utils";
import { FALLBACK_COURSES } from "./seed-fallback";

export interface CatalogCourseItem {
  id: string;
  slug: string;
  judul: string;
  deskripsi: string;
  level: CourseLevel;
  estimasi_jam: number;
  status: CourseStatus;
  module_count: number;
}

export interface PublishedCourseDetail {
  id: string;
  slug: string;
  judul: string;
  deskripsi: string;
  level: CourseLevel;
  estimasi_jam: number;
  apa_dipelajari: string;
  prasyarat: string;
  status: CourseStatus;
  modul_berurutan: boolean;
  modules: ModuleWithLessons[];
  isEnrolled: boolean;
  firstLessonSlug: string | null;
  usingFallbackData: boolean;
}

export interface LessonPageResult {
  course: {
    id: string;
    slug: string;
    judul: string;
    status: CourseStatus;
    modul_berurutan: boolean;
  };
  modules: ModuleWithLessons[];
  lesson: {
    id: string;
    module_id: string;
    slug: string;
    judul: string;
    konten_md: string;
    urutan: number;
    estimasi_menit: number;
    pratinjau: boolean;
  };
  currentModule: ModuleWithLessons;
  prevLesson: OrderedLessonItem | null;
  nextLesson: OrderedLessonItem | null;
  isEnrolled: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  completedLessonIds: string[];
  passedQuizIds: string[];
  lockedModuleIds: string[];
  lockedLessonIds: string[];
  lockedQuizIds: string[];
  isCurrentLessonCompleted: boolean;
  nextActionHref: string | null;
  nextActionLabel: string | null;
  usingFallbackData: boolean;
}

async function loadModulesWithSyllabus(
  supabase: SupabaseClient<Database>,
  courseId: string
): Promise<ModuleWithLessons[]> {
  const [{ data: modulesRaw }, { data: syllabusRows, error: rpcError }] =
    await Promise.all([
      supabase
        .from("modules")
        .select("id, course_id, judul, urutan, quizzes(id, judul)")
        .eq("course_id", courseId)
        .order("urutan", { ascending: true }),
      supabase.rpc("get_course_syllabus", { p_course_id: courseId }),
    ]);

  const lessonsByModule = new Map<string, LessonSummary[]>();
  if (!rpcError && Array.isArray(syllabusRows)) {
    for (const row of syllabusRows) {
      const list = lessonsByModule.get(row.module_id) ?? [];
      list.push(row);
      lessonsByModule.set(row.module_id, list);
    }
  } else {
    const moduleIds = (modulesRaw ?? []).map((m) => m.id);
    if (moduleIds.length > 0) {
      const { data: fallbackLessons } = await supabase
        .from("lessons")
        .select("id, module_id, slug, judul, urutan, estimasi_menit, pratinjau")
        .in("module_id", moduleIds)
        .order("urutan", { ascending: true });
      for (const row of fallbackLessons ?? []) {
        const list = lessonsByModule.get(row.module_id) ?? [];
        list.push(row);
        lessonsByModule.set(row.module_id, list);
      }
    }
  }

  return (modulesRaw ?? []).map((mod) => {
    const quizObj = Array.isArray(mod.quizzes)
      ? mod.quizzes[0] ?? null
      : mod.quizzes ?? null;
    const lessons = [...(lessonsByModule.get(mod.id) ?? [])].sort(
      (a, b) => a.urutan - b.urutan
    );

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
}

const getCachedCourseSyllabus = unstable_cache(
  async (courseId: string): Promise<ModuleWithLessons[]> => {
    const publicClient = createPublicStatelessClient();
    if (!publicClient) return [];
    return loadModulesWithSyllabus(publicClient, courseId);
  },
  ["course-syllabus-v1"],
  { revalidate: 300, tags: ["course-syllabus"] }
);

const getCachedPublishedCourseBySlug = unstable_cache(
  async (slug: string) => {
    const publicClient = createPublicStatelessClient();
    if (!publicClient) return null;
    const { data } = await publicClient
      .from("courses")
      .select("*")
      .eq("slug", slug)
      .eq("status", "terbit")
      .maybeSingle();
    return data;
  },
  ["published-course-by-slug-v1"],
  { revalidate: 300, tags: ["course-syllabus"] }
);

export async function listPublishedCourses(params?: {
  q?: string;
  level?: string;
}): Promise<{ courses: CatalogCourseItem[]; usingFallbackData: boolean }> {
  const supabase = await createOptionalClient();

  if (!supabase) {
    const mapped: CatalogCourseItem[] = FALLBACK_COURSES.map((c) => ({
      id: c.id,
      slug: c.slug,
      judul: c.judul,
      deskripsi: c.deskripsi,
      level: c.level,
      estimasi_jam: c.estimasi_jam,
      status: c.status,
      module_count: c.modules.length,
    }));
    return {
      courses: filterCourses(mapped, params?.q, params?.level),
      usingFallbackData: true,
    };
  }

  const { data: coursesData, error } = await supabase
    .from("courses")
    .select("id, slug, judul, deskripsi, level, estimasi_jam, status, modules(id)")
    .eq("status", "terbit")
    .order("created_at", { ascending: true });

  if (error || !coursesData) {
    return { courses: [], usingFallbackData: false };
  }

  const items: CatalogCourseItem[] = coursesData.map((course) => ({
    id: course.id,
    slug: course.slug,
    judul: course.judul,
    deskripsi: course.deskripsi,
    level: course.level,
    estimasi_jam: course.estimasi_jam,
    status: course.status,
    module_count: Array.isArray(course.modules) ? course.modules.length : 0,
  }));

  return {
    courses: filterCourses(items, params?.q, params?.level),
    usingFallbackData: false,
  };
}

export const getPublishedCourseDetail = cache(
  async (slug: string): Promise<PublishedCourseDetail | null> => {
    const [supabase, session] = await Promise.all([
      createOptionalClient(),
      getCurrentUser(),
    ]);

    if (!supabase) {
      const course = FALLBACK_COURSES.find(
        (c) => c.slug === slug && c.status === "terbit"
      );
      if (!course) return null;
      const flat = flattenCourseLessons(course.modules);
      return {
        id: course.id,
        slug: course.slug,
        judul: course.judul,
        deskripsi: course.deskripsi,
        level: course.level,
        estimasi_jam: course.estimasi_jam,
        apa_dipelajari: course.apa_dipelajari,
        prasyarat: course.prasyarat,
        status: course.status,
        modul_berurutan: course.modul_berurutan,
        modules: course.modules,
        isEnrolled: false,
        firstLessonSlug: flat[0]?.slug ?? null,
        usingFallbackData: true,
      };
    }

    const isAdmin = session?.profile.role === "admin";
    const course = isAdmin
      ? (
          await supabase
            .from("courses")
            .select("*")
            .eq("slug", slug)
            .single()
        ).data
      : await getCachedPublishedCourseBySlug(slug);

    if (!course || (course.status !== "terbit" && !isAdmin)) {
      return null;
    }

    const [modules, enrollmentRes] = await Promise.all([
      isAdmin
        ? loadModulesWithSyllabus(supabase, course.id)
        : getCachedCourseSyllabus(course.id),
      session
        ? supabase
            .from("enrollments")
            .select("id")
            .eq("user_id", session.userId)
            .eq("course_id", course.id)
            .maybeSingle()
        : Promise.resolve({ data: null }),
    ]);

    const isEnrolled = Boolean(enrollmentRes.data);
    const flat = flattenCourseLessons(modules);

    return {
      id: course.id,
      slug: course.slug,
      judul: course.judul,
      deskripsi: course.deskripsi,
      level: course.level,
      estimasi_jam: course.estimasi_jam,
      apa_dipelajari: course.apa_dipelajari,
      prasyarat: course.prasyarat,
      status: course.status,
      modul_berurutan: course.modul_berurutan,
      modules,
      isEnrolled,
      firstLessonSlug: flat[0]?.slug ?? null,
      usingFallbackData: false,
    };
  }
);

export const getLessonPageData = cache(
  async (
    courseSlug: string,
    lessonSlug: string
  ): Promise<
    | { status: "not_found" }
    | { status: "unauthenticated" }
    | { status: "not_enrolled"; courseSlug: string }
    | { status: "locked"; redirectHref: string }
    | { status: "ok"; data: LessonPageResult }
  > => {
    const [supabase, session] = await Promise.all([
      createOptionalClient(),
      getCurrentUser(),
    ]);

  if (!supabase) {
    const course = FALLBACK_COURSES.find(
      (c) => c.slug === courseSlug && c.status === "terbit"
    );
    if (!course) return { status: "not_found" };

    const flat = flattenCourseLessons(course.modules);
    const target = flat.find((l) => l.slug === lessonSlug);
    if (!target) return { status: "not_found" };

    const currentModule = course.modules.find((m) => m.id === target.module_id);
    const fullLesson = currentModule?.lessons.find((l) => l.id === target.id);
    if (!currentModule || !fullLesson) return { status: "not_found" };

    if (!fullLesson.pratinjau) {
      return { status: "unauthenticated" };
    }

    const { prev, next } = getLessonNeighbors(course.modules, fullLesson.id);

    return {
      status: "ok",
      data: {
        course: {
          id: course.id,
          slug: course.slug,
          judul: course.judul,
          status: course.status,
          modul_berurutan: course.modul_berurutan,
        },
        modules: course.modules,
        lesson: fullLesson,
        currentModule,
        prevLesson: prev,
        nextLesson: next,
        isEnrolled: false,
        isAuthenticated: false,
        isAdmin: false,
        completedLessonIds: [],
        passedQuizIds: [],
        lockedModuleIds: [],
        lockedLessonIds: [],
        lockedQuizIds: [],
        isCurrentLessonCompleted: false,
        nextActionHref: next
          ? `/belajar/${course.slug}/${next.slug}`
          : null,
        nextActionLabel: next ? `Berikutnya: ${next.judul}` : null,
        usingFallbackData: true,
      },
    };
  }

  const isAdmin = session?.profile.role === "admin";
  const course = isAdmin
    ? (
        await supabase
          .from("courses")
          .select("id, slug, judul, status, modul_berurutan")
          .eq("slug", courseSlug)
          .single()
      ).data
    : await getCachedPublishedCourseBySlug(courseSlug);

  if (!course || (course.status !== "terbit" && !isAdmin)) {
    return { status: "not_found" };
  }

  const [modules, enrollmentRes] = await Promise.all([
    isAdmin
      ? loadModulesWithSyllabus(supabase, course.id)
      : getCachedCourseSyllabus(course.id),
    session
      ? supabase
          .from("enrollments")
          .select("id")
          .eq("user_id", session.userId)
          .eq("course_id", course.id)
          .maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  const flat = flattenCourseLessons(modules);
  const summary = flat.find((l) => l.slug === lessonSlug);
  if (!summary) {
    return { status: "not_found" };
  }

  const isEnrolled = Boolean(enrollmentRes.data);

  const allowed = canAccessLesson({
    isPublishedCourse: course.status === "terbit",
    isPreviewLesson: summary.pratinjau,
    isEnrolled,
    isAdmin,
  });

  if (!allowed) {
    if (!session) {
      return { status: "unauthenticated" };
    }
    return { status: "not_enrolled", courseSlug: course.slug };
  }

  const shouldLoadProgress = Boolean(session && (isEnrolled || isAdmin));
  const allLessonIds = shouldLoadProgress ? flat.map((l) => l.id) : [];
  const quizIds = shouldLoadProgress
    ? modules
        .map((m) => m.quiz_id)
        .filter((id): id is string => Boolean(id))
    : [];

  const [{ data: lesson }, { data: progressRows }, { data: attemptRows }] =
    await Promise.all([
      supabase.from("lessons").select("*").eq("id", summary.id).single(),
      shouldLoadProgress && session && allLessonIds.length
        ? supabase
            .from("lesson_progress")
            .select("lesson_id")
            .eq("user_id", session.userId)
            .in("lesson_id", allLessonIds)
        : Promise.resolve({ data: [] }),
      shouldLoadProgress && session && quizIds.length
        ? supabase
            .from("quiz_attempts")
            .select("quiz_id, lulus")
            .eq("user_id", session.userId)
            .in("quiz_id", quizIds)
            .eq("lulus", true)
        : Promise.resolve({ data: [] }),
    ]);

  const currentModule = modules.find((m) => m.id === summary.module_id);
  if (!lesson || !currentModule) {
    return { status: "not_found" };
  }

  const completedLessonIds = (progressRows ?? []).map((r) => r.lesson_id);
  const passedQuizIds = Array.from(
    new Set((attemptRows ?? []).map((r) => r.quiz_id))
  );

  const lockedModuleIds =
    isAdmin || !isEnrolled
      ? []
      : getLockedModuleIds(modules, passedQuizIds, course.modul_berurutan);

  if (lockedModuleIds.includes(currentModule.id)) {
    const blockingMod = modules.find(
      (m) => m.quiz_id && !passedQuizIds.includes(m.quiz_id)
    );
    return {
      status: "locked",
      redirectHref: blockingMod?.quiz_id
        ? `/kuis/${blockingMod.quiz_id}`
        : `/kursus/${course.slug}`,
    };
  }

  const lockedLessonIds =
    isAdmin || !isEnrolled
      ? []
      : getLockedLessonIds(
          modules,
          completedLessonIds,
          passedQuizIds,
          course.modul_berurutan
        );

  if (lockedLessonIds.includes(lesson.id)) {
    const resumeSlug = findResumeLessonSlug(modules, completedLessonIds);
    return {
      status: "locked",
      redirectHref: resumeSlug
        ? `/belajar/${course.slug}/${resumeSlug}`
        : `/kursus/${course.slug}`,
    };
  }

  const lockedQuizIds =
    isAdmin || !isEnrolled
      ? []
      : getLockedQuizIds(
          modules,
          completedLessonIds,
          passedQuizIds,
          course.modul_berurutan
        );

  const { prev, next } = getLessonNeighbors(modules, lesson.id);
  const isLastLessonInModule =
    currentModule.lessons[currentModule.lessons.length - 1]?.id === lesson.id;

  let nextActionHref: string | null = null;
  let nextActionLabel: string | null = null;

  if (isLastLessonInModule && currentModule.quiz_id && isEnrolled) {
    nextActionHref = `/kuis/${currentModule.quiz_id}`;
    nextActionLabel = `Kerjakan kuis: ${currentModule.quiz_judul ?? "Kuis Modul"}`;
  } else if (next && (isEnrolled || next.pratinjau)) {
    nextActionHref = `/belajar/${course.slug}/${next.slug}`;
    nextActionLabel = `Berikutnya: ${next.judul}`;
  } else if (!next && isEnrolled) {
    nextActionHref = `/proyek/${course.slug}`;
    nextActionLabel = "Lanjut ke Proyek Akhir";
  }

  return {
    status: "ok",
    data: {
      course: {
        id: course.id,
        slug: course.slug,
        judul: course.judul,
        status: course.status,
        modul_berurutan: course.modul_berurutan,
      },
      modules,
      lesson,
      currentModule,
      prevLesson: prev,
      nextLesson: next,
      isEnrolled,
      isAuthenticated: Boolean(session),
      isAdmin,
      completedLessonIds,
      passedQuizIds,
      lockedModuleIds,
      lockedLessonIds,
      lockedQuizIds,
      isCurrentLessonCompleted: completedLessonIds.includes(lesson.id),
      nextActionHref,
      nextActionLabel,
      usingFallbackData: false,
    },
  };
});

