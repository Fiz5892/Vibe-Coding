import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Sparkles,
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
    isCurrentLessonCompleted,
    nextActionHref,
    nextActionLabel,
  } = result.data;

  const currentHref = `/belajar/${course.slug}/${lesson.slug}`;

  return (
    <BelajarShell
      courseSlug={course.slug}
      courseTitle={course.judul}
      currentLessonId={lesson.id}
      modules={modules}
      completedLessonIds={completedLessonIds}
      passedQuizIds={passedQuizIds}
      lockedModuleIds={lockedModuleIds}
      isEnrolled={isEnrolled}
    >
      <article className="mx-auto max-w-[72ch] space-y-6">
        {!isEnrolled && lesson.pratinjau ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/25 bg-primary/8 px-4 py-3.5 text-sm">
            <span className="flex items-center gap-2">
              <Sparkles className="size-4 shrink-0 text-primary" />
              <span>
                Anda sedang membaca materi <strong>Pratinjau</strong>. Daftar
                gratis untuk membuka semua modul dan kuis.
              </span>
            </span>
            <Link
              href={`/kursus/${course.slug}`}
              className={buttonVariants({ size: "sm" })}
            >
              Daftar kursus
            </Link>
          </div>
        ) : null}

        <header className="space-y-3 rounded-2xl border border-border/80 bg-card p-6 shadow-2xs">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <Badge variant="secondary">{currentModule.judul}</Badge>
            <span className="inline-flex items-center gap-1">
              <Clock className="size-3.5" />
              ±{lesson.estimasi_menit} menit baca
            </span>
            {lesson.pratinjau ? <Badge variant="outline">Pratinjau</Badge> : null}
            {isCurrentLessonCompleted ? (
              <Badge variant="success">Selesai</Badge>
            ) : null}
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {lesson.judul}
          </h1>
        </header>

        <div className="pt-2">
          <MarkdownRenderer content={lesson.konten_md} />
        </div>

        <footer className="mt-12 space-y-4 border-t border-border pt-6">
          {isEnrolled ? (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-primary/20 bg-primary/5 p-5">
              <div className="text-sm">
                {isCurrentLessonCompleted ? (
                  <span className="inline-flex items-center gap-2 font-medium text-success">
                    <CheckCircle2 className="size-4" />
                    Materi ini sudah ditandai selesai.
                  </span>
                ) : (
                  <div className="space-y-0.5">
                    <p className="font-medium text-foreground">
                      Selesai membaca materi ini?
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Tandai selesai untuk menyimpan progres dan lanjut otomatis.
                    </p>
                  </div>
                )}
              </div>
              <form action={markLessonCompleteAction}>
                <input type="hidden" name="lessonId" value={lesson.id} />
                <input type="hidden" name="courseSlug" value={course.slug} />
                <input
                  type="hidden"
                  name="nextHref"
                  value={nextActionHref ?? currentHref}
                />
                <Button
                  type="submit"
                  size="lg"
                  variant={isCurrentLessonCompleted ? "outline" : "default"}
                >
                  <CheckCircle2 className="size-4" />
                  <span>
                    {isCurrentLessonCompleted
                      ? nextActionLabel ?? "Sudah selesai"
                      : "Tandai selesai & lanjut"}
                  </span>
                </Button>
              </form>
            </div>
          ) : null}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              {prevLesson ? (
                <Link
                  href={`/belajar/${course.slug}/${prevLesson.slug}`}
                  className={buttonVariants({
                    variant: "outline",
                    className: "w-full justify-start sm:w-auto",
                  })}
                >
                  <ChevronLeft className="size-4" />
                  <span>Sebelumnya: {prevLesson.judul}</span>
                </Link>
              ) : (
                <span className="text-xs text-muted-foreground">
                  Ini adalah materi pertama.
                </span>
              )}
            </div>

            <div>
              {nextActionHref && nextActionLabel ? (
                <Link
                  href={nextActionHref}
                  className={buttonVariants({
                    variant: isEnrolled ? "outline" : "default",
                    className: "w-full justify-end sm:w-auto",
                  })}
                >
                  <span>{nextActionLabel}</span>
                  <ChevronRight className="size-4" />
                </Link>
              ) : nextLesson && !isEnrolled ? (
                <Link
                  href={`/kursus/${course.slug}`}
                  className={buttonVariants({
                    variant: "default",
                    className: "w-full sm:w-auto",
                  })}
                >
                  Daftar untuk lanjut
                </Link>
              ) : null}
            </div>
          </div>
        </footer>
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
          <div className="h-10 w-2/3 animate-pulse rounded-lg bg-muted" />
          <div className="h-64 animate-pulse rounded-xl bg-muted" />
        </div>
      }
    >
      <BelajarContent params={params} />
    </Suspense>
  );
}
