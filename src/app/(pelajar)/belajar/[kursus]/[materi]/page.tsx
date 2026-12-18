import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { BelajarShell } from "@/components/belajar/belajar-shell";
import { MarkdownRenderer } from "@/components/markdown/markdown-renderer";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { getLessonPageData } from "@/lib/layanan/kursus";
import { markLessonCompleteAction } from "./actions";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ kursus: string; materi: string }>;
}): Promise<Metadata> {
  const { kursus, materi } = await params;
  const res = await getLessonPageData(kursus, materi);
  if (res.status !== "ok") {
    return { title: "Materi Belajar" };
  }
  return {
    title: `${res.data.lesson.judul} — ${res.data.course.judul}`,
  };
}

async function BelajarContent({
  params,
}: {
  params: Promise<{ kursus: string; materi: string }>;
}) {
  const { kursus, materi } = await params;
  const result = await getLessonPageData(kursus, materi);

  if (result.status === "not_found") {
    notFound();
  }
  if (result.status === "unauthenticated") {
    redirect(`/masuk?next=${encodeURIComponent(`/belajar/${kursus}/${materi}`)}`);
  }
  if (result.status === "not_enrolled") {
    redirect(`/kursus/${result.courseSlug}?perluDaftar=1`);
  }
  if (result.status === "locked") {
    redirect(result.redirectHref);
  }

  const {
    course,
    modules,
    lesson,
    currentModule,
    prevLesson,
    nextLesson,
    isEnrolled,
    completedLessonIds,
    passedQuizIds,
    lockedModuleIds,
    lockedLessonIds,
    lockedQuizIds,
    isCurrentLessonCompleted,
    nextActionHref,
    nextActionLabel,
  } = result.data;

  const currentHref = `/belajar/${course.slug}/${lesson.slug}`;
  const lessonIndexInModule = Math.max(
    1,
    currentModule.lessons.findIndex((item) => item.id === lesson.id) + 1
  );
  const moduleLessonsCount = currentModule.lessons.length;

  const bottomBar = (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0 flex-1">
        {prevLesson ? (
          <Link
            href={`/belajar/${course.slug}/${prevLesson.slug}`}
            className={buttonVariants({
              variant: "ghost",
              size: "sm",
              className: "max-w-full justify-start px-2 sm:px-3",
            })}
          >
            <ChevronLeft className="size-4 shrink-0" />
            <span className="truncate">{prevLesson.judul}</span>
          </Link>
        ) : (
          <span className="px-2 text-xs text-muted-foreground">
            Materi pertama
          </span>
        )}
      </div>

      <div className="hidden items-center justify-center gap-2 md:flex">
        <span className="max-w-xs truncate text-sm font-semibold text-foreground">
          {lesson.judul}
        </span>
        {isCurrentLessonCompleted ? (
          <Badge variant="success" className="gap-1">
            <CheckCircle2 className="size-3" />
            <span>Selesai</span>
          </Badge>
        ) : null}
      </div>

      <div className="flex min-w-0 flex-1 justify-end">
        {isEnrolled && !isCurrentLessonCompleted ? (
          <form action={markLessonCompleteAction}>
            <input type="hidden" name="lessonId" value={lesson.id} />
            <input type="hidden" name="courseSlug" value={course.slug} />
            <input
              type="hidden"
              name="nextHref"
              value={nextActionHref ?? currentHref}
            />
            <Button type="submit" size="sm" className="max-w-full">
              <span className="truncate">
                {nextActionLabel
                  ? `Selesai & ${nextActionLabel}`
                  : "Tandai selesai"}
              </span>
              <ChevronRight className="size-4 shrink-0" />
            </Button>
          </form>
        ) : nextActionHref && nextActionLabel ? (
          <Link
            href={nextActionHref}
            className={buttonVariants({
              variant: isEnrolled ? "outline" : "default",
              size: "sm",
              className: "max-w-full justify-end",
            })}
          >
            <span className="truncate">{nextActionLabel}</span>
            <ChevronRight className="size-4 shrink-0" />
          </Link>
        ) : nextLesson && !isEnrolled ? (
          <Link
            href={`/kursus/${course.slug}`}
            className={buttonVariants({
              variant: "default",
              size: "sm",
            })}
          >
            Daftar untuk lanjut
          </Link>
        ) : null}
      </div>
    </div>
  );

  return (
    <BelajarShell
      courseSlug={course.slug}
      courseTitle={course.judul}
      currentModuleTitle={currentModule.judul}
      currentLessonId={lesson.id}
      modules={modules}
      completedLessonIds={completedLessonIds}
      passedQuizIds={passedQuizIds}
      lockedModuleIds={lockedModuleIds}
      lockedLessonIds={lockedLessonIds}
      lockedQuizIds={lockedQuizIds}
      isEnrolled={isEnrolled}
      bottomBar={bottomBar}
    >
      <article className="w-full space-y-6">
        {!isEnrolled && lesson.pratinjau ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-muted/40 px-4 py-3 text-sm">
            <span>
              Materi <strong>Pratinjau</strong>. Daftar gratis untuk membuka
              seluruh modul dan kuis.
            </span>
            <Link
              href={`/kursus/${course.slug}`}
              className={buttonVariants({ size: "sm" })}
            >
              Daftar kursus
            </Link>
          </div>
        ) : null}

        <header className="space-y-4">
          <div className="space-y-2 border-b border-border pb-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
                <BookOpen className="size-3.5" />
                <span>
                  Materi {lessonIndexInModule} dari {moduleLessonsCount}
                </span>
              </span>
              {lesson.pratinjau ? (
                <Badge variant="outline">Pratinjau</Badge>
              ) : null}
              {isCurrentLessonCompleted ? (
                <Badge variant="success">Selesai</Badge>
              ) : null}
            </div>
            <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <span className="font-semibold text-foreground/90">
                {currentModule.judul}
              </span>
              <span>·</span>
              <span>±{lesson.estimasi_menit} menit baca</span>
            </div>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {lesson.judul}
          </h1>
        </header>

        <MarkdownRenderer content={lesson.konten_md} />
      </article>
    </BelajarShell>
  );
}

export default function BelajarPage({
  params,
}: {
  params: Promise<{ kursus: string; materi: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl space-y-6 px-4 py-12">
          <div className="h-10 w-2/3 animate-pulse rounded-md bg-muted" />
          <div className="h-64 animate-pulse rounded-lg bg-muted" />
        </div>
      }
    >
      <BelajarContent params={params} />
    </Suspense>
  );
}
