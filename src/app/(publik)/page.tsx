import Link from "next/link";
import { Suspense } from "react";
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
import { listPublishedCourses } from "@/lib/layanan/kursus";

async function KursusUnggulanSection() {
  const { courses } = await listPublishedCourses();
  const featured = courses.slice(0, 3);

  if (featured.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
        Belum ada kursus yang diterbitkan saat ini.
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {featured.map((course) => (
        <Card key={course.id} className="justify-between">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <Badge variant="secondary">{course.level}</Badge>
              <span className="text-xs text-muted-foreground">
                ±{course.estimasi_jam} jam · {course.module_count} modul
              </span>
            </div>
            <CardTitle className="mt-2 text-lg">{course.judul}</CardTitle>
            <CardDescription className="line-clamp-3">
              {course.deskripsi}
            </CardDescription>
          </CardHeader>
          <CardContent />
          <CardFooter>
            <Link
              href={`/kursus/${course.slug}`}
              className={buttonVariants({
                variant: "default",
                className: "w-full",
              })}
            >
              Lihat silabus
            </Link>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}

export default function BerandaPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-20">
      <section className="max-w-2xl space-y-6">
        <p className="inline-flex items-center rounded-full border border-border bg-muted px-3 py-1 text-xs font-medium text-foreground">
          Platform Belajar Modul Vibe Coding
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Pahami konsep dasar software agar lebih lancar membangun aplikasi bersama AI.
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
          BelajarVibe membantu pemula IT berbahasa Indonesia memahami cara kerja
          aplikasi, API, database, dan alat developer secara runtut—tanpa
          hafalan syntax.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href="/kursus"
            className={buttonVariants({ variant: "default", size: "lg" })}
          >
            Jelajahi katalog kursus
          </Link>
          <Link
            href="/daftar"
            className={buttonVariants({ variant: "outline", size: "lg" })}
          >
            Buat akun gratis
          </Link>
        </div>
      </section>

      <section className="mt-16 grid gap-6 border-t border-border pt-12 sm:grid-cols-3">
        <div className="space-y-2 rounded-xl border border-border bg-card p-6">
          <h2 className="text-base font-semibold text-card-foreground">
            Materi Runtut
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Disusun per modul dengan bahasa sederhana, analogi nyata, dan contoh
            prompt AI.
          </p>
        </div>
        <div className="space-y-2 rounded-xl border border-border bg-card p-6">
          <h2 className="text-base font-semibold text-card-foreground">
            Kuis &amp; Progres
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Uji pemahaman di setiap akhir modul dan pantau kemajuan belajar Anda.
          </p>
        </div>
        <div className="space-y-2 rounded-xl border border-border bg-card p-6">
          <h2 className="text-base font-semibold text-card-foreground">
            Proyek &amp; Sertifikat
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Bangun proyek akhir nyata bersama AI, dapatkan ulasan, dan raih
            sertifikat terverifikasi.
          </p>
        </div>
      </section>

      <section className="mt-16 space-y-6 border-t border-border pt-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">
              Kursus Unggulan
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Mulai dari dasar sebelum membangun aplikasi Anda sendiri bersama AI.
            </p>
          </div>
          <Link
            href="/kursus"
            className="text-sm font-medium text-primary hover:underline"
          >
            Lihat semua kursus →
          </Link>
        </div>

        <Suspense
          fallback={
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              <div className="h-56 animate-pulse rounded-xl border border-border bg-card" />
            </div>
          }
        >
          <KursusUnggulanSection />
        </Suspense>
      </section>
    </div>
  );
}
