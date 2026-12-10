import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowDown, ArrowUp, ChevronLeft } from "lucide-react";
import {
  deleteQuestionAction,
  deleteQuizAction,
  reorderQuestionAction,
  upsertQuizAction,
} from "@/app/admin/actions";
import { CreateQuestionForm } from "@/components/admin/admin-forms";
import { ConfirmDeleteButton } from "@/components/admin/confirm-delete-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getAdminQuizDetail } from "@/lib/layanan/admin";

export const metadata: Metadata = {
  title: "Kelola Kuis & Soal — Admin",
};

async function AdminKuisContent({
  params,
}: {
  params: Promise<{ quizId: string }>;
}) {
  const { quizId } = await params;
  const data = await getAdminQuizDetail(quizId);
  if (!data) notFound();

  const { quiz, questions } = data;
  const modObj = Array.isArray(quiz.modules) ? quiz.modules[0] : quiz.modules;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <Link
            href={`/admin/modul/${quiz.module_id}`}
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            <ChevronLeft className="size-4" />
            Kembali ke {modObj?.judul ?? "Modul"}
          </Link>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            {quiz.judul}
          </h1>
        </div>

        <form action={deleteQuizAction}>
          <input type="hidden" name="quizId" value={quiz.id} />
          <input type="hidden" name="moduleId" value={quiz.module_id} />
          <ConfirmDeleteButton
            confirmMessage="Hapus kuis beserta seluruh soalnya?"
            label="Hapus kuis"
          />
        </form>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Pengaturan Kuis</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            action={upsertQuizAction}
            className="flex flex-col gap-3 sm:flex-row sm:items-end"
          >
            <input type="hidden" name="moduleId" value={quiz.module_id} />
            <div className="flex-1 space-y-1.5">
              <Label htmlFor="judul">Judul Kuis</Label>
              <Input id="judul" name="judul" defaultValue={quiz.judul} required />
            </div>
            <div className="w-40 space-y-1.5">
              <Label htmlFor="nilaiLulus">Nilai Lulus (%)</Label>
              <Input
                id="nilaiLulus"
                name="nilaiLulus"
                type="number"
                min={1}
                max={100}
                defaultValue={quiz.nilai_lulus}
                required
              />
            </div>
            <Button type="submit">Simpan pengaturan</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Tambah Soal Pilihan Ganda</CardTitle>
          <CardDescription>
            Disarankan 8 sampai 10 soal per modul.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CreateQuestionForm quizId={quiz.id} />
        </CardContent>
      </Card>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-foreground">
          Daftar Soal ({questions.length})
        </h2>

        {questions.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            Belum ada soal pada kuis ini.
          </div>
        ) : (
          <div className="space-y-4">
            {questions.map((q, idx) => {
              const pilihan = Array.isArray(q.pilihan) ? q.pilihan : [];
              return (
                <Card key={q.id}>
                  <CardHeader>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1">
                        <span className="font-mono text-xs text-muted-foreground">
                          Soal #{q.urutan}
                        </span>
                        <CardTitle className="text-base">{q.teks}</CardTitle>
                      </div>

                      <div className="flex items-center gap-2">
                        <form action={reorderQuestionAction}>
                          <input type="hidden" name="quizId" value={quiz.id} />
                          <input type="hidden" name="questionId" value={q.id} />
                          <input type="hidden" name="direction" value="up" />
                          <Button
                            type="submit"
                            variant="outline"
                            size="icon-sm"
                            disabled={idx === 0}
                            aria-label="Naikkan urutan soal"
                          >
                            <ArrowUp className="size-4" />
                          </Button>
                        </form>
                        <form action={reorderQuestionAction}>
                          <input type="hidden" name="quizId" value={quiz.id} />
                          <input type="hidden" name="questionId" value={q.id} />
                          <input type="hidden" name="direction" value="down" />
                          <Button
                            type="submit"
                            variant="outline"
                            size="icon-sm"
                            disabled={idx === questions.length - 1}
                            aria-label="Turunkan urutan soal"
                          >
                            <ArrowDown className="size-4" />
                          </Button>
                        </form>
                        <form action={deleteQuestionAction}>
                          <input type="hidden" name="quizId" value={quiz.id} />
                          <input type="hidden" name="questionId" value={q.id} />
                          <ConfirmDeleteButton
                            confirmMessage="Hapus soal ini?"
                            label="Hapus"
                          />
                        </form>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <ul className="grid gap-1.5 sm:grid-cols-2">
                      {pilihan.map((opt, optIdx) => (
                        <li
                          key={optIdx}
                          className={`flex items-center justify-between rounded-lg border px-3 py-1.5 ${
                            optIdx === q.jawaban_benar
                              ? "border-success/50 bg-success/10 font-medium"
                              : "border-border text-muted-foreground"
                          }`}
                        >
                          <span>
                            {String.fromCharCode(65 + optIdx)}. {opt}
                          </span>
                          {optIdx === q.jawaban_benar ? (
                            <Badge variant="success">Benar</Badge>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                    {q.penjelasan ? (
                      <p className="text-xs text-muted-foreground">
                        <strong>Penjelasan:</strong> {q.penjelasan}
                      </p>
                    ) : null}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default function AdminQuizPage({
  params,
}: {
  params: Promise<{ quizId: string }>;
}) {
  return (
    <Suspense
      fallback={<div className="h-64 animate-pulse rounded-xl bg-muted" />}
    >
      <AdminKuisContent params={params} />
    </Suspense>
  );
}

