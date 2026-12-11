import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, BookOpen, Clock, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { listPublishedCourses } from "@/lib/layanan/kursus";

export const metadata: Metadata = {
  title: "Katalog Kursus",
  description:
    "Jelajahi seluruh kursus konsep dasar software dan vibe coding di BelajarVibe.",
};

async function KatalogContent({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; level?: string }>;
}) {
  const params = await searchParams;
  const q = params.q?.trim() ?? "";
  const level = params.level?.trim() ?? "";

  const { courses, usingFallbackData } = await listPublishedCourses({
    q,
    level,
  });

  return (
    <div className="space-y-8">
      {usingFallbackData ? (
        <div
          role="note"
          className="rounded-xl border border-border bg-muted/50 px-4 py-3 text-sm text-muted-foreground"
        >
          Menampilkan data contoh sementara karena koneksi Supabase belum
          dikonfigurasi di `.env`.
        </div>
      ) : null}

      <form
        method="GET"
        action="/kursus"
        className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-2xs sm:flex-row sm:items-center"
      >
        <div className="relative flex-1">
          <label htmlFor="q" className="sr-only">
            Cari kursus
          </label>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="q"
            name="q"
            defaultValue={q}
            className="pl-9"
            placeholder="Cari judul atau topik kursus..."
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="level" className="sr-only">
            Filter level
          </label>
          <select
            id="level"
            name="level"
            defaultValue={level}
            className="h-9 rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <option value="">Semua level</option>
            <option value="Pemula">Pemula</option>
            <option value="Menengah">Menengah</option>
          </select>
          <Button type="submit">Cari</Button>
          {q || level ? (
            <Link
              href="/kursus"
              className={buttonVariants({ variant: "ghost", size: "default" })}
            >
              Reset
            </Link>
          ) : null}
        </div>
      </form>

      {courses.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center">
          <BookOpen className="mx-auto mb-3 size-8 text-muted-foreground" />
          <p className="text-base font-semibold text-foreground">
            Tidak ada kursus yang cocok
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Coba kata kunci lain atau hapus filter level untuk melihat semua
            kursus terbit.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <Card
              key={course.id}
              className="justify-between transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
            >
              <CardHeader className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="secondary">{course.level}</Badge>
                  <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Clock className="size-3.5" />
                    ±{course.estimasi_jam} jam · {course.module_count} modul
                  </span>
                </div>
                <CardTitle className="text-lg">{course.judul}</CardTitle>
                <CardDescription className="leading-relaxed">
                  {course.deskripsi}
                </CardDescription>
              </CardHeader>
              <CardContent />
              <CardFooter>
                <Link
                  href={`/kursus/${course.slug}`}
                  className={buttonVariants({
                    variant: "default",
                    className: "w-full justify-between",
                  })}
                >
                  <span>Lihat detail &amp; silabus</span>
                  <ArrowRight className="size-4" />
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export default function KatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; level?: string }>;
}) {
  return (
    <div>
      <section className="border-b border-border/70 bg-gradient-to-b from-primary/5 to-background">
        <div className="mx-auto max-w-6xl space-y-2 px-4 py-10 sm:px-6">
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Katalog Kursus
          </h1>
          <p className="max-w-2xl text-base text-muted-foreground">
            Pilih kursus terstruktur untuk memahami konsep software bersama AI,
            lengkap dengan kuis dan proyek akhir.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <Suspense
          fallback={
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              <div className="h-56 animate-pulse rounded-2xl border border-border bg-card" />
            </div>
          }
        >
          <KatalogContent searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
