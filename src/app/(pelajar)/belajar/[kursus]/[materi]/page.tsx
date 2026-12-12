import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { CheckCircle2, ChevronLeft, ChevronRight } from "lucide-react";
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

        {/* Judul materi bernapas langsung di kanvas baca tanpa kotak berlebihan */}
        <header className="space-y-3 border-b border-border pb-6">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span className="font-medium text-foreground">
              {currentModule.judul}
            </span>
            <span>·</span>
            <span>±{lesson.estimasi_menit} menit baca</span>
            {lesson.pratinjau ? <Badge variant="outline">Pratinjau</Badge> : null}
            {isCurrentLessonCompleted ? (
              <Badge variant="success">Selesai</Badge>
            ) : null}
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {lesson.judul}
          </h1>
        </header>

        <MarkdownRenderer content={lesson.konten_md} />

        <footer className="mt-12 space-y-5 border-t border-border pt-6">
          {isEnrolled ? (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border bg-muted/35 p-4">
              <div className="text-sm">
                {isCurrentLessonCompleted ? (
                  <span className="inline-flex items-center gap-2 font-medium text-success">
                    <CheckCircle2 className="size-4" />
                    Materi ini sudah ditandai selesai.
                  </span>
                ) : (
                  <span className="text-muted-foreground">
                    Tandai selesai untuk menyimpan progres dan lanjut ke materi
                    berikutnya.
                  </span>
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
                  Materi pertama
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
          <div className="h-10 w-2/3 animate-pulse rounded-md bg-muted" />
          <div className="h-64 animate-pulse rounded-lg bg-muted" />
        </div>
      }
    >
      <BelajarContent params={params} />
    </Suspense>
  );
}
