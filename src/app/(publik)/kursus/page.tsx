import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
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
          dikonfigurasi di `.env.local`.
        </div>
      ) : null}

      <form
        method="GET"
        action="/kursus"
        className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center"
      >
        <div className="flex-1">
          <label htmlFor="q" className="sr-only">
            Cari kursus
          </label>
          <Input
            id="q"
            name="q"
            defaultValue={q}
            placeholder="Cari judul atau topik kursus..."
          />
        </div>
        <div className="flex items-center gap-2">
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
        <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center">
          <p className="text-base font-medium text-foreground">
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
            <Card key={course.id} className="justify-between">
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="secondary">{course.level}</Badge>
                  <span className="text-xs text-muted-foreground">
                    ±{course.estimasi_jam} jam · {course.module_count} modul
                  </span>
                </div>
                <CardTitle className="mt-2 text-lg">{course.judul}</CardTitle>
                <CardDescription>{course.deskripsi}</CardDescription>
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
                  Lihat detail &amp; silabus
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
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Katalog Kursus
        </h1>
        <p className="text-base text-muted-foreground">
          Pilih kursus terstruktur untuk memahami konsep software bersama AI.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <div className="h-56 animate-pulse rounded-xl border border-border bg-card" />
          </div>
        }
      >
        <KatalogContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

