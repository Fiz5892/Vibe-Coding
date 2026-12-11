import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  GraduationCap,
} from "lucide-react";
import { Navbar } from "@/components/navbar";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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

  return (
    <div className="mx-auto max-w-5xl space-y-10 px-4 py-10 sm:px-6">
      {params.error === "akses_ditolak" ? (
        <div
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          Halaman tersebut hanya dapat diakses oleh admin.
        </div>
      ) : null}

      <section className="rounded-2xl border border-border bg-gradient-to-br from-primary/6 via-card to-card p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Halo, {session.profile.nama}
            </h1>
            <p className="text-sm text-muted-foreground">
              Terus lanjutkan sedikit demi sedikit setiap hari—konsistensi lebih
              penting daripada terburu-buru.
            </p>
          </div>
          <Link
            href="/kursus"
            className={buttonVariants({ variant: "outline" })}
          >
            Jelajahi katalog
          </Link>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="flex items-center gap-3 rounded-xl border border-border/80 bg-background/80 p-3.5">
            <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <GraduationCap className="size-4" />
            </span>
            <div>
              <p className="text-xs text-muted-foreground">Kursus Diikuti</p>
              <p className="text-lg font-bold text-foreground">
                {enrolledCourses.length}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-border/80 bg-background/80 p-3.5">
            <span className="flex size-9 items-center justify-center rounded-lg bg-success/12 text-success">
              <CheckCircle2 className="size-4" />
            </span>
            <div>
              <p className="text-xs text-muted-foreground">Materi Selesai</p>
              <p className="text-lg font-bold text-foreground">
                {totalCompletedLessons}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-border/80 bg-background/80 p-3.5">
            <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Award className="size-4" />
            </span>
            <div>
              <p className="text-xs text-muted-foreground">Sertifikat</p>
              <p className="text-lg font-bold text-foreground">
                {certificates.length}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <BookOpen className="size-5 text-primary" />
          <h2 className="text-xl font-semibold text-foreground">Kursus Saya</h2>
        </div>

        {enrolledCourses.length === 0 ? (
          <Card>
            <CardContent className="space-y-4 py-12 text-center">
              <p className="text-base font-semibold text-foreground">
                Anda belum mendaftar di kursus mana pun
              </p>
              <p className="mx-auto max-w-md text-sm text-muted-foreground">
                Mulai dari kursus Dasar Vibe Coding untuk memahami fondasi
                software bersama AI secara terstruktur.
              </p>
              <Link href="/kursus" className={buttonVariants({ size: "lg" })}>
                <span>Lihat katalog kursus</span>
                <ArrowRight className="size-4" />
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2">
            {enrolledCourses.map((course) => (
              <Card
                key={course.courseId}
                className="justify-between transition-all hover:border-primary/40 hover:shadow-sm"
              >
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="secondary">{course.level}</Badge>
                    <span className="text-xs text-muted-foreground">
                      {course.completedLessons} / {course.totalLessons} materi
                    </span>
                  </div>
                  <CardTitle className="mt-2 text-lg">{course.judul}</CardTitle>
                  <CardDescription>
                    Estimasi ±{course.estimasiJam} jam
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className="text-muted-foreground">Progres</span>
                    <span
                      className={
                        course.progressPercent === 100
                          ? "text-success"
                          : "text-primary"
                      }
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
                    className="h-2.5 w-full overflow-hidden rounded-full bg-muted"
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
                </CardContent>
                <CardFooter className="flex flex-wrap gap-2">
                  <Link
                    href={course.resumeHref}
                    className={buttonVariants({
                      className: "flex-1 justify-between",
                    })}
                  >
                    <span>
                      {course.progressPercent === 100
                        ? "Tinjau materi"
                        : "Lanjutkan belajar"}
                    </span>
                    <ArrowRight className="size-4" />
                  </Link>
                  <Link
                    href={`/proyek/${course.slug}`}
                    className={buttonVariants({ variant: "outline" })}
                  >
                    Proyek Akhir
                  </Link>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Award className="size-5 text-success" />
          <h2 className="text-xl font-semibold text-foreground">
            Sertifikat Saya
          </h2>
        </div>

        {certificates.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            Sertifikat akan terbit otomatis setelah proyek akhir Anda diterima
            oleh mentor/admin.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {certificates.map((cert) => (
              <Card key={cert.id}>
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="success">Terverifikasi</Badge>
                    <span className="font-mono text-xs text-muted-foreground">
                      {cert.kode}
                    </span>
                  </div>
                  <CardTitle className="mt-2 text-lg">
                    {cert.kursusJudul}
                  </CardTitle>
                  <CardDescription>
                    Terbit{" "}
                    {new Date(cert.terbitAt).toLocaleDateString("id-ID", {
                      dateStyle: "long",
                    })}
                  </CardDescription>
                </CardHeader>
                <CardFooter>
                  <Link
                    href={`/sertifikat/${cert.kode}`}
                    className={buttonVariants({
                      variant: "outline",
                      className: "w-full justify-between",
                    })}
                  >
                    <span>Lihat halaman verifikasi</span>
                    <ExternalLink className="size-4" />
                  </Link>
                </CardFooter>
              </Card>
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
            <div className="mx-auto max-w-5xl space-y-6 px-4 py-10">
              <div className="h-28 animate-pulse rounded-2xl bg-muted" />
              <div className="grid gap-6 sm:grid-cols-2">
                <div className="h-52 animate-pulse rounded-2xl bg-muted" />
                <div className="h-52 animate-pulse rounded-2xl bg-muted" />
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
