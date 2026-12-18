import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { ChevronLeft } from "lucide-react";
import { KuisRunner } from "@/components/belajar/kuis-runner";
import { Navbar } from "@/components/navbar";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getQuizPageData } from "@/lib/layanan/kuis";

export const metadata: Metadata = {
  title: "Kuis Modul",
};

async function KuisContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const res = await getQuizPageData(id);

  if (res.status === "not_found") {
    notFound();
  }
  if (res.status === "unauthenticated") {
    redirect(`/masuk?next=${encodeURIComponent(`/kuis/${id}`)}`);
  }
  if (res.status === "not_enrolled") {
    redirect(`/kursus/${res.courseSlug}?perluDaftar=1`);
  }
  if (res.status === "locked") {
    redirect(res.backHref);
  }

  const {
    quiz,
    course,
    moduleJudul,
    questions,
    attempts,
    hasPassedBefore,
    nextLessonHref,
    backToLessonHref,
  } = res.data;

  return (
    <div className="w-full space-y-8 px-4 py-10 sm:px-6 lg:px-10">
      <div className="space-y-3">
        <Link
          href={backToLessonHref}
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="size-4" />
          Kembali ke materi
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">{course.judul}</Badge>
          <Badge variant="outline">{moduleJudul}</Badge>
          {hasPassedBefore ? <Badge variant="success">Sudah Lulus</Badge> : null}
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {quiz.judul}
        </h1>
      </div>

      {questions.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Kuis Belum Memiliki Soal</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Soal untuk kuis modul ini belum ditambahkan oleh admin.
            </p>
            <Link
              href={backToLessonHref}
              className={buttonVariants({ variant: "outline" })}
            >
              Kembali ke materi
            </Link>
          </CardContent>
        </Card>
      ) : (
        <KuisRunner
          quizId={quiz.id}
          questions={questions}
          nilaiLulus={quiz.nilai_lulus}
          nextLessonHref={nextLessonHref}
        />
      )}

      {attempts.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Riwayat Percobaan</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-border text-sm">
              {attempts.map((attempt) => (
                <li
                  key={attempt.id}
                  className="flex items-center justify-between py-2"
                >
                  <span className="text-muted-foreground">
                    {new Date(attempt.created_at).toLocaleString("id-ID", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-foreground">
                      {attempt.skor}%
                    </span>
                    <Badge
                      variant={attempt.lulus ? "success" : "destructive"}
                    >
                      {attempt.lulus ? "Lulus" : "Belum"}
                    </Badge>
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      ) : null}

      {hasPassedBefore && nextLessonHref ? (
        <div className="flex justify-end">
          <Link
            href={nextLessonHref}
            className={buttonVariants({ variant: "outline" })}
          >
            Lanjut ke modul berikutnya
          </Link>
        </div>
      ) : null}
    </div>
  );
}

export default function KuisPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="w-full space-y-6 px-4 py-10 sm:px-6 lg:px-10">
              <div className="h-24 animate-pulse rounded-xl bg-muted" />
              <div className="h-64 animate-pulse rounded-xl bg-muted" />
            </div>
          }
        >
          <KuisContent params={params} />
        </Suspense>
      </main>
    </div>
  );
}

