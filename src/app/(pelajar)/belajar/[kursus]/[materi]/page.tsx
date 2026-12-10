import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { BelajarShell } from "@/components/belajar/belajar-shell";
import { MarkdownRenderer } from "@/components/markdown/markdown-renderer";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { getLessonPageData } from "@/lib/layanan/kursus";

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

  const {
    course,
    modules,
    lesson,
    currentModule,
    prevLesson,
    nextLesson,
    isEnrolled,
  } = result.data;

  return (
    <BelajarShell
      courseSlug={course.slug}
      courseTitle={course.judul}
      currentLessonId={lesson.id}
      modules={modules}
      isEnrolled={isEnrolled}
    >
      <article className="mx-auto max-w-[72ch] space-y-6">
        {!isEnrolled && lesson.pratinjau ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/25 bg-primary/5 px-4 py-3 text-sm">
            <span>
              Anda sedang melihat materi <strong>Pratinjau</strong>. Daftar
              gratis untuk membuka semua modul dan kuis.
            </span>
            <Link
              href={`/kursus/${course.slug}`}
              className={buttonVariants({ size: "sm" })}
            >
              Daftar kursus
            </Link>
          </div>
        ) : null}

        <header className="space-y-3 border-b border-border pb-6">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span>{currentModule.judul}</span>
            <span>·</span>
            <span>±{lesson.estimasi_menit} menit baca</span>
            {lesson.pratinjau ? <Badge variant="outline">Pratinjau</Badge> : null}
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {lesson.judul}
          </h1>
        </header>

        <MarkdownRenderer content={lesson.konten_md} />

        <footer className="mt-10 flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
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
            {nextLesson && (isEnrolled || nextLesson.pratinjau) ? (
              <Link
                href={`/belajar/${course.slug}/${nextLesson.slug}`}
                className={buttonVariants({
                  variant: "default",
                  className: "w-full justify-end sm:w-auto",
                })}
              >
                <span>Berikutnya: {nextLesson.judul}</span>
                <ChevronRight className="size-4" />
              </Link>
            ) : nextLesson ? (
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

