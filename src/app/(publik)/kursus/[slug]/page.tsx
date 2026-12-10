import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { CheckCircle2, Lock, PlayCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getCurrentUser } from "@/lib/layanan/auth";
import { getPublishedCourseDetail } from "@/lib/layanan/kursus";
import { createOptionalClient } from "@/lib/supabase/server";
import { enrollCourseAction } from "./actions";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const course = await getPublishedCourseDetail(slug);
  if (!course) {
    return { title: "Kursus Tidak Ditemukan" };
  }
  return {
    title: course.judul,
    description: course.deskripsi,
  };
}

async function CourseDetailContent({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{
    autoEnroll?: string;
    perluDaftar?: string;
    error?: string;
  }>;
}) {
  const { slug } = await params;
  const query = await searchParams;
  const course = await getPublishedCourseDetail(slug);

  if (!course) {
    notFound();
  }

  // Alur 2 di Bagian 7 PRD: setelah daftar/masuk dengan ?autoEnroll=1, otomatis daftarkan ke kursus
  if (query.autoEnroll === "1" && !course.isEnrolled) {
    const session = await getCurrentUser();
    const supabase = await createOptionalClient();
    if (session && supabase && course.status === "terbit") {
      const { error: autoEnrollError } = await supabase
        .from("enrollments")
        .upsert(
          {
            user_id: session.userId,
            course_id: course.id,
          },
          { onConflict: "user_id,course_id", ignoreDuplicates: true }
        );
      if (!autoEnrollError) {
        if (course.firstLessonSlug) {
          redirect(`/belajar/${course.slug}/${course.firstLessonSlug}`);
        }
        redirect(`/kursus/${course.slug}`);
      }
    }
  }

  const totalLessons = course.modules.reduce(
    (sum, mod) => sum + mod.lessons.length,
    0
  );
  const learningOutcomes = course.apa_dipelajari
    .split(";")
    .map((item) => item.trim())
    .filter(Boolean);

  return (
    <div className="mx-auto max-w-5xl space-y-10 px-4 py-10 sm:px-6">
      {query.perluDaftar === "1" ? (
        <div
          role="alert"
          className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-300"
        >
          Daftar ke kursus ini terlebih dahulu untuk membuka materi lengkap.
        </div>
      ) : null}

      {query.error === "gagal_daftar" ? (
        <div
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          Gagal mendaftar ke kursus. Pastikan migrasi dan hak akses database
          (0002 &amp; 0004) sudah dijalankan di Supabase.
        </div>
      ) : null}

      {query.error === "supabase_belum_siap" ? (
        <div
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          Koneksi Supabase belum dikonfigurasi. Lengkapi `.env.local` untuk
          mengaktifkan pendaftaran kursus.
        </div>
      ) : null}

      <section className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">{course.level}</Badge>
            {course.status === "draf" ? (
              <Badge variant="warning">Draf (Pratinjau Admin)</Badge>
            ) : null}
            <span className="text-sm text-muted-foreground">
              ±{course.estimasi_jam} jam · {course.modules.length} modul ·{" "}
              {totalLessons} materi
            </span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {course.judul}
          </h1>
          <p className="text-base leading-relaxed text-muted-foreground">
            {course.deskripsi}
          </p>
        </div>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="text-lg">
              {course.isEnrolled ? "Anda sudah terdaftar" : "Mulai belajar"}
            </CardTitle>
            <CardDescription>
              {course.isEnrolled
                ? "Lanjutkan membaca materi dan kerjakan kuis modul."
                : "Gratis untuk seluruh materi, kuis, proyek akhir, dan sertifikat."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {course.isEnrolled && course.firstLessonSlug ? (
              <Link
                href={`/belajar/${course.slug}/${course.firstLessonSlug}`}
                className={buttonVariants({
                  variant: "default",
                  size: "lg",
                  className: "w-full",
                })}
              >
                Lanjutkan belajar
              </Link>
            ) : course.usingFallbackData ? (
              <Link
                href={
                  course.firstLessonSlug
                    ? `/belajar/${course.slug}/${course.firstLessonSlug}`
                    : "/daftar"
                }
                className={buttonVariants({
                  variant: "default",
                  size: "lg",
                  className: "w-full",
                })}
              >
                Buka materi pratinjau
              </Link>
            ) : (
              <form action={enrollCourseAction}>
                <input type="hidden" name="courseId" value={course.id} />
                <input type="hidden" name="courseSlug" value={course.slug} />
                <input
                  type="hidden"
                  name="firstLessonSlug"
                  value={course.firstLessonSlug ?? ""}
                />
                <Button type="submit" size="lg" className="w-full">
                  Daftar kursus ini
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Apa yang akan dipelajari</CardTitle>
          </CardHeader>
          <CardContent>
            {learningOutcomes.length > 0 ? (
              <ul className="space-y-2.5 text-sm text-foreground">
                {learningOutcomes.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">
                Ringkasan capaian belajar belum ditambahkan.
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Prasyarat</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {course.prasyarat || "Tidak ada prasyarat khusus."}
            </p>
          </CardContent>
        </Card>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">
            Silabus Kursus
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Materi bertanda Pratinjau dapat dibaca sebelum mendaftar.
          </p>
        </div>

        {course.modules.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            Silabus modul belum tersedia.
          </div>
        ) : (
          <div className="space-y-4">
            {course.modules.map((mod) => (
              <Card key={mod.id}>
                <CardHeader className="pb-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <CardTitle className="text-base">{mod.judul}</CardTitle>
                    <span className="text-xs text-muted-foreground">
                      {mod.lessons.length} materi
                      {mod.quiz_id ? " · Kuis akhir modul" : ""}
                    </span>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="divide-y divide-border">
                    {mod.lessons.map((lesson) => {
                      const canOpen = course.isEnrolled || lesson.pratinjau;
                      return (
                        <li
                          key={lesson.id}
                          className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm"
                        >
                          <div className="flex items-center gap-2.5">
                            {canOpen ? (
                              <PlayCircle className="size-4 shrink-0 text-primary" />
                            ) : (
                              <Lock className="size-4 shrink-0 text-muted-foreground" />
                            )}
                            {canOpen ? (
                              <Link
                                href={`/belajar/${course.slug}/${lesson.slug}`}
                                className="font-medium text-foreground hover:text-primary hover:underline"
                              >
                                {lesson.judul}
                              </Link>
                            ) : (
                              <span className="text-foreground">
                                {lesson.judul}
                              </span>
                            )}
                            {lesson.pratinjau ? (
                              <Badge variant="outline">Pratinjau</Badge>
                            ) : null}
                          </div>
                          <span className="text-xs text-muted-foreground">
                            ±{lesson.estimasi_menit} menit
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default function CourseDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{
    autoEnroll?: string;
    perluDaftar?: string;
    error?: string;
  }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6">
          <div className="h-40 animate-pulse rounded-xl border border-border bg-card" />
          <div className="h-64 animate-pulse rounded-xl border border-border bg-card" />
        </div>
      }
    >
      <CourseDetailContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

