"use client";

import Link from "next/link";
import * as React from "react";
import { useActionState } from "react";
import { CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import {
  submitQuizAction,
  type SubmitQuizState,
} from "@/app/(pelajar)/kuis/[id]/actions";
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
import type {
  QuizGradingResult,
  QuizQuestionPublic,
} from "@/lib/layanan/kuis-utils";

const initialState: SubmitQuizState = {};

export function KuisRunner({
  quizId,
  questions,
  nilaiLulus,
  nextLessonHref,
}: {
  quizId: string;
  questions: QuizQuestionPublic[];
  nilaiLulus: number;
  nextLessonHref: string | null;
}) {
  const [state, action, pending] = useActionState(
    submitQuizAction,
    initialState
  );
  const [retakeKey, setRetakeKey] = React.useState(0);
  const [dismissedResult, setDismissedResult] =
    React.useState<QuizGradingResult | null>(null);
  const showReview = Boolean(state.result && state.result !== dismissedResult);

  if (questions.length === 0) {
    return (
      <Card>
        <CardContent className="py-10 text-center text-sm text-muted-foreground">
          Belum ada soal pada kuis ini.
        </CardContent>
      </Card>
    );
  }

  if (state.result && showReview) {
    const res = state.result;
    return (
      <div className="space-y-6">
        <Card
          className={
            res.lulus
              ? "border-success/40 bg-success/5"
              : "border-destructive/30 bg-destructive/5"
          }
        >
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge variant={res.lulus ? "success" : "destructive"}>
                {res.lulus ? "Lulus" : "Belum Lulus"}
              </Badge>
              <span className="text-sm text-muted-foreground">
                Syarat lulus: {res.nilaiLulus}%
              </span>
            </div>
            <CardTitle className="mt-2 text-2xl">
              Skor Anda: {res.skor}% ({res.correctCount} dari{" "}
              {res.totalQuestions} benar)
            </CardTitle>
            <CardDescription>
              {res.lulus
                ? "Selamat! Anda lulus kuis ini dan dapat melanjutkan ke modul berikutnya."
                : "Nilai Anda belum mencapai batas lulus. Pelajari pembahasan di bawah lalu coba lagi."}
            </CardDescription>
          </CardHeader>
          <CardFooter className="flex flex-wrap gap-3">
            {res.lulus && nextLessonHref ? (
              <Link
                href={nextLessonHref}
                className={buttonVariants({ variant: "default" })}
              >
                Lanjut ke materi berikutnya
              </Link>
            ) : null}
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setDismissedResult(res);
                setRetakeKey((k) => k + 1);
              }}
            >
              <RotateCcw className="size-4" />
              <span>Kerjakan ulang</span>
            </Button>
          </CardFooter>
        </Card>

        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-foreground">
            Pembahasan Jawaban
          </h2>
          {res.reviews.map((item, idx) => (
            <Card key={item.questionId}>
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <CardTitle className="text-base leading-relaxed">
                    {idx + 1}. {item.teks}
                  </CardTitle>
                  {item.isCorrect ? (
                    <CheckCircle2
                      aria-label="Benar"
                      className="size-5 shrink-0 text-success"
                    />
                  ) : (
                    <XCircle
                      aria-label="Salah"
                      className="size-5 shrink-0 text-destructive"
                    />
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <ul className="space-y-1.5">
                  {item.pilihan.map((opt, optIdx) => {
                    const isCorrectOpt = optIdx === item.correctIndex;
                    const isSelectedOpt = optIdx === item.selectedIndex;
                    return (
                      <li
                        key={optIdx}
                        className={`rounded-lg border px-3 py-2 ${
                          isCorrectOpt
                            ? "border-success/50 bg-success/10 font-medium text-foreground"
                            : isSelectedOpt
                              ? "border-destructive/40 bg-destructive/10 text-destructive"
                              : "border-border text-muted-foreground"
                        }`}
                      >
                        {opt}
                        {isCorrectOpt ? " (Jawaban benar)" : ""}
                        {isSelectedOpt && !isCorrectOpt ? " (Pilihan Anda)" : ""}
                      </li>
                    );
                  })}
                </ul>
                {item.penjelasan ? (
                  <p className="rounded-lg bg-muted/60 px-3 py-2 text-muted-foreground">
                    <strong className="text-foreground">Penjelasan:</strong>{" "}
                    {item.penjelasan}
                  </p>
                ) : null}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <form key={retakeKey} action={action} className="space-y-6">
      <input type="hidden" name="quizId" value={quizId} />

      {state.error ? (
        <div
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {state.error}
        </div>
      ) : null}

      <div className="rounded-xl border border-border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
        Pilih satu jawaban paling tepat untuk setiap soal. Nilai lulus minimum:{" "}
        <strong className="text-foreground">{nilaiLulus}%</strong>.
      </div>

      {questions.map((question, idx) => (
        <Card key={question.id}>
          <CardHeader>
            <CardTitle className="text-base leading-relaxed">
              {idx + 1}. {question.teks}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <fieldset className="space-y-2">
              <legend className="sr-only">
                Pilihan untuk soal {idx + 1}
              </legend>
              {question.pilihan.map((opt) => (
                <label
                  key={opt.index}
                  className="flex cursor-pointer items-start gap-3 rounded-lg border border-border px-3 py-2.5 text-sm transition-colors hover:bg-muted/50 has-[:checked]:border-primary has-[:checked]:bg-primary/5"
                >
                  <input
                    type="radio"
                    name={`q_${question.id}`}
                    value={opt.index}
                    required
                    className="mt-0.5 size-4 accent-primary"
                  />
                  <span className="leading-relaxed text-foreground">
                    {opt.teks}
                  </span>
                </label>
              ))}
            </fieldset>
          </CardContent>
        </Card>
      ))}

      <div className="flex justify-end">
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? "Menilai jawaban..." : "Kirim jawaban kuis"}
        </Button>
      </div>
    </form>
  );
}
