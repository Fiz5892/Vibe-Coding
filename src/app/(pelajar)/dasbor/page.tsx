import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Play,
} from "lucide-react";
import { Navbar } from "@/components/navbar";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { requireAuth } from "@/lib/layanan/auth";
import { getLearnerDashboardData } from "@/lib/layanan/dasbor";

export const metadata: Metadata = {
  title: "Dasbor Pelajar",
  description: "Pantau progres belajar kursus dan sertifikat Anda.",
  robots: { index: false, follow: false },
};

async function DasborContent({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await requireAuth("/dasbor");
  const params = await searchParams;
  const { enrolledCourses, certificates } = await getLearnerDashboardData(
    session.userId
  );

  const totalCompletedLessons = enrolledCourses.reduce(
    (sum, c) => sum + c.completedLessons,
    0
  );
  const activeCourse =
    enrolledCourses.find((c) => c.progressPercent < 100) ??
    enrolledCourses[0] ??
    null;

  return (
    <div className="w-full space-y-10 px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
      {params.error === "akses_ditolak" ? (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          Halaman tersebut hanya dapat diakses oleh admin.
        </div>
      ) : null}

      <section className="flex flex-wrap items-center justify-between gap-6 border-b border-border pb-6">
        <div className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Halo, {session.profile.nama}
          </h1>
          <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs font-medium text-foreground">
              <BookOpen className="size-3.5 text-primary" />
              {enrolledCourses.length} kursus
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs font-medium text-foreground">
              <CheckCircle2 className="size-3.5 text-success" />
              {totalCompletedLessons} materi selesai
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs font-medium text-foreground">
              <Award className="size-3.5 text-primary" />
              {certificates.length} sertifikat
            </span>
          </div>
        </div>
        <Link
          href="/kursus"
          className={buttonVariants({ variant: "outline" })}
        >
          Jelajahi katalog kursus
        </Link>
      </section>

      {activeCourse ? (
        <section
          aria-label="Lanjutkan belajar"
          className="rounded-2xl border border-primary/25 bg-accent/40 p-6 sm:p-8"
        >
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="flex-1 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
                  <Play className="size-3 fill-current" />
                  <span>
                    {activeCourse.progressPercent === 100
                      ? "Kursus Selesai"
                      : "Lanjutkan Belajar"}
                  </span>
                </span>
                <Badge variant="secondary">{activeCourse.level}</Badge>
                <span className="text-xs text-muted-foreground">
                  {activeCourse.completedLessons} dari{" "}
                  {activeCourse.totalLessons} materi selesai
                </span>
              </div>

              <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                {activeCourse.judul}
              </h2>

              <div className="max-w-xl space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">
                    Progres keseluruhan
                  </span>
                  <span className="font-mono font-semibold text-primary">
                    {activeCourse.progressPercent}%
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-background/80">
                  <div
                    className={`h-full transition-all duration-300 ${
                      activeCourse.progressPercent === 100
                        ? "bg-success"
                        : "bg-primary"
                    }`}
                    style={{ width: `${activeCourse.progressPercent}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href={activeCourse.resumeHref}
                className={buttonVariants({ size: "lg" })}
              >
                <span>
                  {activeCourse.progressPercent === 100
                    ? "Tinjau Materi"
                    : "Lanjutkan Materi"}
                </span>
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href={`/proyek/${activeCourse.slug}`}
                className={buttonVariants({ variant: "outline", size: "lg" })}
              >
                Proyek Akhir
              </Link>
            </div>
          </div>
        </section>
      ) : null}

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-foreground">Kursus Saya</h2>

        {enrolledCourses.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-10 text-center">
            <p className="text-base font-medium text-foreground">
              Anda belum mendaftar di kursus mana pun
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Mulai dari kursus Dasar Vibe Coding untuk mempelajari fondasi
              software bersama AI.
            </p>
            <Link
              href="/kursus"
              className={buttonVariants({ className: "mt-4" })}
            >
              Lihat katalog kursus
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {enrolledCourses.map((course) => (
              <div
                key={course.courseId}
                className="flex flex-col justify-between rounded-xl border border-border bg-card p-6 transition-all hover:border-primary/40 hover:shadow-sm"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                    <Badge variant="secondary">{course.level}</Badge>
                    <span>
                      {course.completedLessons} / {course.totalLessons} materi · ±
                      {course.estimasiJam} jam
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-card-foreground">
                    {course.judul}
                  </h3>
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Progres</span>
                      <span
                        className={`font-mono font-semibold ${
                          course.progressPercent === 100
                            ? "text-success"
                            : "text-foreground"
                        }`}
                      >
                        {course.progressPercent}%
                      </span>
                    </div>
                    <div
                      role="progressbar"
                      aria-valuenow={course.progressPercent}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`Progres ${course.judul}`}
                      className="h-2 w-full overflow-hidden rounded-full bg-muted"
                    >
                      <div
                        className={`h-full transition-all duration-300 ${
                          course.progressPercent === 100
                            ? "bg-success"
                            : "bg-primary"
                        }`}
                        style={{ width: `${course.progressPercent}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-2">
                  <Link
                    href={course.resumeHref}
                    className={buttonVariants({
                      className: "flex-1 justify-between",
                    })}
                  >
                    <span>
                      {course.progressPercent === 100
                        ? "Tinjau materi"
                        : "Lanjutkan"}
                    </span>
                    <ArrowRight className="size-4" />
                  </Link>
                  <Link
                    href={`/proyek/${course.slug}`}
                    className={buttonVariants({ variant: "outline" })}
                  >
                    Proyek Akhir
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4 border-t border-border pt-8">
        <h2 className="text-lg font-semibold text-foreground">
          Sertifikat Saya
        </h2>

        {certificates.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Sertifikat akan terbit otomatis setelah proyek akhir Anda diterima
            oleh mentor/admin.
          </p>
        ) : (
          <div className="divide-y divide-border rounded-lg border border-border bg-card">
            {certificates.map((cert) => (
              <div
                key={cert.id}
                className="flex flex-wrap items-center justify-between gap-4 p-5"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge variant="success">Terverifikasi</Badge>
                    <span className="font-mono text-xs text-muted-foreground">
                      {cert.kode}
                    </span>
                  </div>
                  <p className="font-semibold text-foreground">
                    {cert.kursusJudul}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Terbit{" "}
                    {new Date(cert.terbitAt).toLocaleDateString("id-ID", {
                      dateStyle: "long",
                    })}
                  </p>
                </div>
                <Link
                  href={`/sertifikat/${cert.kode}`}
                  className={buttonVariants({ variant: "outline", size: "sm" })}
                >
                  <span>Verifikasi</span>
                  <ExternalLink className="size-3.5" />
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default function DasborPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="w-full space-y-6 px-4 py-10 sm:px-6 lg:px-10">
              <div className="h-16 w-1/2 animate-pulse rounded-md bg-muted" />
              <div className="grid gap-6 sm:grid-cols-2">
                <div className="h-48 animate-pulse rounded-lg bg-muted" />
                <div className="h-48 animate-pulse rounded-lg bg-muted" />
              </div>
            </div>
          }
        >
          <DasborContent searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}
