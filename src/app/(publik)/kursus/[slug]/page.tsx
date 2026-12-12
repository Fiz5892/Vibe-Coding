import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { ArrowRight, CheckCircle2, Lock, PlayCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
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
          className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-300"
        >
          Daftar ke kursus ini terlebih dahulu untuk membuka materi lengkap.
        </div>
      ) : null}

      {query.error === "gagal_daftar" ? (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          Gagal mendaftar ke kursus. Pastikan migrasi dan hak akses database
          (0002 &amp; 0004) sudah dijalankan di Supabase.
        </div>
      ) : null}

      {query.error === "supabase_belum_siap" ? (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          Koneksi Supabase belum dikonfigurasi. Lengkapi `.env` untuk
          mengaktifkan pendaftaran kursus.
        </div>
      ) : null}

      <div className="grid gap-10 lg:grid-cols-[1fr_300px]">
        <div className="space-y-10">
          <section className="space-y-4 border-b border-border pb-8">
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <Badge variant="secondary">{course.level}</Badge>
              {course.status === "draf" ? (
                <Badge variant="warning">Draf (Pratinjau Admin)</Badge>
              ) : null}
              <span>±{course.estimasi_jam} jam</span>
              <span>·</span>
              <span>{course.modules.length} modul</span>
              <span>·</span>
              <span>{totalLessons} materi</span>
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {course.judul}
            </h1>
            <p className="text-base leading-relaxed text-muted-foreground">
              {course.deskripsi}
            </p>
          </section>

          <section className="grid gap-8 sm:grid-cols-2">
            <div className="space-y-3">
              <h2 className="text-base font-semibold text-foreground">
                Apa yang akan dipelajari
              </h2>
              {learningOutcomes.length > 0 ? (
                <ul className="space-y-2.5 text-sm text-foreground/90">
                  {learningOutcomes.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
                      <span className="leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Ringkasan capaian belajar belum ditambahkan.
                </p>
              )}
            </div>

            <div className="space-y-3">
              <h2 className="text-base font-semibold text-foreground">
                Prasyarat
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {course.prasyarat || "Tidak ada prasyarat khusus."}
              </p>
            </div>
          </section>

          <section className="space-y-5 border-t border-border pt-8">
            <div className="space-y-1">
              <h2 className="text-xl font-bold tracking-tight text-foreground">
                Silabus Kursus
              </h2>
              <p className="text-sm text-muted-foreground">
                Materi bertanda Pratinjau dapat dibaca gratis sebelum mendaftar.
              </p>
            </div>

            {course.modules.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Silabus modul belum tersedia.
              </p>
            ) : (
              <div className="divide-y divide-border rounded-lg border border-border bg-card">
                {course.modules.map((mod, idx) => (
                  <div key={mod.id} className="p-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-base font-semibold text-foreground">
                        <span className="mr-2 font-mono text-xs text-muted-foreground">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        {mod.judul}
                      </h3>
                      <span className="text-xs text-muted-foreground">
                        {mod.lessons.length} materi
                        {mod.quiz_id ? " · Kuis modul" : ""}
                      </span>
                    </div>

                    <ul className="mt-3 space-y-1">
                      {mod.lessons.map((lesson) => {
                        const canOpen = course.isEnrolled || lesson.pratinjau;
                        return (
                          <li
                            key={lesson.id}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-muted/40"
                          >
                            <div className="flex items-center gap-2.5">
                              {canOpen ? (
                                <PlayCircle className="size-4 shrink-0 text-primary" />
                              ) : (
                                <Lock className="size-3.5 shrink-0 text-muted-foreground" />
                              )}
                              {canOpen ? (
                                <Link
                                  href={`/belajar/${course.slug}/${lesson.slug}`}
                                  className="font-medium text-foreground hover:text-primary hover:underline"
                                >
                                  {lesson.judul}
                                </Link>
                              ) : (
                                <span className="text-foreground/80">
                                  {lesson.judul}
                                </span>
                              )}
                              {lesson.pratinjau ? (
                                <Badge variant="outline">Pratinjau</Badge>
                              ) : null}
                            </div>
                            <span className="font-mono text-xs text-muted-foreground">
                              {lesson.estimasi_menit}m
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Panel aksi daftar sticky */}
        <aside className="lg:sticky lg:top-20 lg:h-fit">
          <div className="space-y-5 rounded-lg border border-border bg-card p-6">
            <div className="space-y-1">
              <p className="text-base font-semibold text-foreground">
                {course.isEnrolled ? "Anda sudah terdaftar" : "Ikuti kursus ini"}
              </p>
              <p className="text-sm text-muted-foreground">
                {course.isEnrolled
                  ? "Lanjutkan membaca materi dan kerjakan kuis modul."
                  : "Akses penuh seluruh materi, kuis, ulasan proyek, dan sertifikat."}
              </p>
            </div>

            {course.isEnrolled && course.firstLessonSlug ? (
              <Link
                href={`/belajar/${course.slug}/${course.firstLessonSlug}`}
                className={buttonVariants({
                  variant: "default",
                  size: "lg",
                  className: "w-full justify-between",
                })}
              >
                <span>Lanjutkan belajar</span>
                <ArrowRight className="size-4" />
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
                  className: "w-full justify-between",
                })}
              >
                <span>Buka materi pratinjau</span>
                <ArrowRight className="size-4" />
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
                <Button
                  type="submit"
                  size="lg"
                  className="w-full justify-between"
                >
                  <span>Daftar gratis</span>
                  <ArrowRight className="size-4" />
                </Button>
              </form>
            )}

            <dl className="divide-y divide-border border-t border-border pt-2 text-xs">
              <div className="flex justify-between py-2">
                <dt className="text-muted-foreground">Level</dt>
                <dd className="font-medium text-foreground">{course.level}</dd>
              </div>
              <div className="flex justify-between py-2">
                <dt className="text-muted-foreground">Estimasi belajar</dt>
                <dd className="font-medium text-foreground">
                  ±{course.estimasi_jam} jam
                </dd>
              </div>
              <div className="flex justify-between py-2">
                <dt className="text-muted-foreground">Total materi</dt>
                <dd className="font-medium text-foreground">
                  {totalLessons} materi
                </dd>
              </div>
              <div className="flex justify-between py-2">
                <dt className="text-muted-foreground">Sertifikat</dt>
                <dd className="font-medium text-foreground">Tersedia</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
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
          <div className="h-40 animate-pulse rounded-lg border border-border bg-muted/40" />
        </div>
      }
    >
      <CourseDetailContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
