import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import {
  Award,
  CheckCircle2,
  ChevronLeft,
  ExternalLink,
  Lock,
} from "lucide-react";
import { ProyekSubmissionForm } from "@/components/belajar/proyek-form";
import { Navbar } from "@/components/navbar";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getProjectPageData } from "@/lib/layanan/proyek";
import type { SubmissionStatus } from "@/types/database";

export const metadata: Metadata = {
  title: "Proyek Akhir",
};

function statusBadge(status: SubmissionStatus) {
  if (status === "diterima") {
    return <Badge variant="success">Diterima</Badge>;
  }
  if (status === "perlu_revisi") {
    return <Badge variant="destructive">Perlu Revisi</Badge>;
  }
  return <Badge variant="warning">Menunggu Penilaian</Badge>;
}

async function ProyekContent({
  params,
}: {
  params: Promise<{ kursus: string }>;
}) {
  const { kursus } = await params;
  const res = await getProjectPageData(kursus);

  if (res.status === "not_found") {
    notFound();
  }
  if (res.status === "unauthenticated") {
    redirect(`/masuk?next=${encodeURIComponent(`/proyek/${kursus}`)}`);
  }
  if (res.status === "not_enrolled") {
    redirect(`/kursus/${res.courseSlug}?perluDaftar=1`);
  }

  const {
    course,
    eligible,
    canSubmitNow,
    completedLessons,
    totalLessons,
    passedQuizzes,
    totalQuizzes,
    submissions,
    certificate,
  } = res.data;

  return (
    <div className="w-full space-y-8 px-4 py-10 sm:px-6 lg:px-10">
      <div className="space-y-2">
        <Link
          href="/dasbor"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="size-4" />
          Kembali ke dasbor
        </Link>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Proyek Akhir — {course.judul}
        </h1>
        <p className="text-sm text-muted-foreground">
          Kirimkan tautan repositori GitHub dan tautan demo aplikasi Anda untuk
          dinilai oleh mentor/admin.
        </p>
      </div>

      {certificate ? (
        <Card className="border-success/40 bg-success/5">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Award className="size-5 text-success" />
              <CardTitle className="text-lg">
                Selamat! Sertifikat Anda Sudah Terbit
              </CardTitle>
            </div>
            <CardDescription>
              Kode sertifikat:{" "}
              <span className="font-mono font-semibold text-foreground">
                {certificate.kode}
              </span>
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link
              href={`/sertifikat/${certificate.kode}`}
              className={buttonVariants({ variant: "default" })}
            >
              <span>Buka halaman verifikasi sertifikat</span>
              <ExternalLink className="size-4" />
            </Link>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Syarat Pengiriman Proyek</CardTitle>
          <CardDescription>
            Pastikan seluruh materi selesai dan seluruh kuis akhir modul lulus.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="flex items-center gap-3 rounded-lg border border-border p-3 text-sm">
            {completedLessons >= totalLessons && totalLessons > 0 ? (
              <CheckCircle2 className="size-5 shrink-0 text-success" />
            ) : (
              <Lock className="size-5 shrink-0 text-muted-foreground" />
            )}
            <div>
              <p className="font-medium text-foreground">Materi Selesai</p>
              <p className="text-xs text-muted-foreground">
                {completedLessons} dari {totalLessons} materi
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-lg border border-border p-3 text-sm">
            {passedQuizzes >= totalQuizzes ? (
              <CheckCircle2 className="size-5 shrink-0 text-success" />
            ) : (
              <Lock className="size-5 shrink-0 text-muted-foreground" />
            )}
            <div>
              <p className="font-medium text-foreground">Kuis Modul Lulus</p>
              <p className="text-xs text-muted-foreground">
                {passedQuizzes} dari {totalQuizzes} kuis
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {eligible ? (
        canSubmitNow ? (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">
                {submissions.length > 0
                  ? "Kirim Ulang Revisi Proyek"
                  : "Formulir Pengiriman Proyek"}
              </CardTitle>
              <CardDescription>
                Pastikan repositori dapat diakses dan aplikasi demo berjalan
                normal.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ProyekSubmissionForm
                courseId={course.id}
                courseSlug={course.slug}
              />
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="py-6 text-sm text-muted-foreground">
              {submissions[0]?.status === "menunggu"
                ? "Pengiriman terbaru Anda sedang menunggu penilaian admin."
                : "Proyek akhir Anda sudah diterima."}
            </CardContent>
          </Card>
        )
      ) : (
        <Card>
          <CardContent className="flex flex-wrap items-center justify-between gap-3 py-6 text-sm text-muted-foreground">
            <span>
              Lengkapi semua materi dan lulus kuis terlebih dahulu sebelum
              mengirim proyek.
            </span>
            <Link
              href={`/kursus/${course.slug}`}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              Lihat silabus
            </Link>
          </CardContent>
        </Card>
      )}

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-foreground">
          Riwayat Pengiriman &amp; Ulasan
        </h2>
        {submissions.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            Belum ada pengiriman proyek pada kursus ini.
          </div>
        ) : (
          <div className="space-y-4">
            {submissions.map((item) => (
              <Card key={item.id}>
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    {statusBadge(item.status)}
                    <span className="text-xs text-muted-foreground">
                      {new Date(item.created_at).toLocaleString("id-ID", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="grid gap-2 sm:grid-cols-2">
                    <div>
                      <span className="text-xs text-muted-foreground">
                        Repositori:
                      </span>
                      <a
                        href={item.tautan_repo}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block truncate font-medium text-primary hover:underline"
                      >
                        {item.tautan_repo}
                      </a>
                    </div>
                    <div>
                      <span className="text-xs text-muted-foreground">
                        Demo:
                      </span>
                      <a
                        href={item.tautan_demo}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block truncate font-medium text-primary hover:underline"
                      >
                        {item.tautan_demo}
                      </a>
                    </div>
                  </div>
                  {item.catatan ? (
                    <p className="text-muted-foreground">
                      <strong className="text-foreground">Catatan Anda:</strong>{" "}
                      {item.catatan}
                    </p>
                  ) : null}
                  {item.ulasan ? (
                    <div className="rounded-lg bg-muted/60 p-3">
                      <p className="text-xs font-semibold text-foreground">
                        Ulasan Penilai:
                      </p>
                      <p className="mt-1 text-muted-foreground">{item.ulasan}</p>
                    </div>
                  ) : null}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default function ProyekPage({
  params,
}: {
  params: Promise<{ kursus: string }>;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="w-full space-y-6 px-4 py-10 sm:px-6 lg:px-10">
              <div className="h-32 animate-pulse rounded-xl bg-muted" />
              <div className="h-64 animate-pulse rounded-xl bg-muted" />
            </div>
          }
        >
          <ProyekContent params={params} />
        </Suspense>
      </main>
    </div>
  );
}

