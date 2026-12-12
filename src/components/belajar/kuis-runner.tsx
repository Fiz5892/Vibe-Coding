"use client";

import Link from "next/link";
import * as React from "react";
import { useActionState } from "react";
import { ArrowRight, CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import {
  submitQuizAction,
  type SubmitQuizState,
} from "@/app/(pelajar)/kuis/[id]/actions";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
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
  const [selectedMap, setSelectedMap] = React.useState<Record<string, number>>(
    {}
  );
  const [dismissedResult, setDismissedResult] =
    React.useState<QuizGradingResult | null>(null);
  const showReview = Boolean(state.result && state.result !== dismissedResult);

  if (questions.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
        Belum ada soal pada kuis ini.
      </div>
    );
  }

  if (state.result && showReview) {
    const res = state.result;
    return (
      <div className="space-y-8">
        <div
          className={`space-y-4 rounded-lg border p-6 ${
            res.lulus
              ? "border-success/40 bg-success/5"
              : "border-destructive/30 bg-destructive/5"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge variant={res.lulus ? "success" : "destructive"}>
              {res.lulus ? "Lulus" : "Belum Lulus"}
            </Badge>
            <span className="text-xs text-muted-foreground">
              Batas lulus: {res.nilaiLulus}%
            </span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            Skor Anda: {res.skor}% ({res.correctCount} dari {res.totalQuestions}{" "}
            benar)
          </h2>
          <p className="text-sm text-muted-foreground">
            {res.lulus
              ? "Modul berikutnya kini terbuka. Anda juga dapat meninjau pembahasan tiap soal di bawah."
              : "Pelajari pembahasan di bawah lalu ulangi kuis kapan saja."}
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            {res.lulus && nextLessonHref ? (
              <Link
                href={nextLessonHref}
                className={buttonVariants({ variant: "default" })}
              >
                <span>Lanjut ke materi berikutnya</span>
                <ArrowRight className="size-4" />
              </Link>
            ) : null}
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setDismissedResult(res);
                setSelectedMap({});
                setRetakeKey((k) => k + 1);
              }}
            >
              <RotateCcw className="size-4" />
              <span>Kerjakan ulang</span>
            </Button>
          </div>
        </div>

        <div className="divide-y divide-border rounded-lg border border-border bg-card">
          <div className="px-5 py-3.5">
            <h3 className="text-base font-semibold text-foreground">
              Pembahasan Jawaban
            </h3>
          </div>
          {res.reviews.map((item, idx) => (
            <div key={item.questionId} className="space-y-3 p-5">
              <div className="flex items-start justify-between gap-3">
                <p className="text-base font-medium leading-relaxed text-foreground">
                  {idx + 1}. {item.teks}
                </p>
                {item.isCorrect ? (
                  <CheckCircle2
                    aria-label="Benar"
                    className="mt-0.5 size-5 shrink-0 text-success"
                  />
                ) : (
                  <XCircle
                    aria-label="Salah"
                    className="mt-0.5 size-5 shrink-0 text-destructive"
                  />
                )}
              </div>

              <ul className="space-y-1.5 text-sm">
                {item.pilihan.map((opt, optIdx) => {
                  const isCorrectOpt = optIdx === item.correctIndex;
                  const isSelectedOpt = optIdx === item.selectedIndex;
                  return (
                    <li
                      key={optIdx}
                      className={`rounded-md border px-3 py-2 ${
                        isCorrectOpt
                          ? "border-success/50 bg-success/10 font-medium text-foreground"
                          : isSelectedOpt
                            ? "border-destructive/40 bg-destructive/10 text-destructive"
                            : "border-border text-muted-foreground"
                      }`}
                    >
                      {opt}
                      {isCorrectOpt ? " — Jawaban benar" : ""}
                      {isSelectedOpt && !isCorrectOpt ? " — Pilihan Anda" : ""}
                    </li>
                  );
                })}
              </ul>

              {item.penjelasan ? (
                <p className="border-l-2 border-border pl-3 text-sm text-muted-foreground">
                  <strong className="text-foreground">Penjelasan:</strong>{" "}
                  {item.penjelasan}
                </p>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    );
  }

  const answeredCount = Object.keys(selectedMap).length;

  return (
    <form key={retakeKey} action={action} className="space-y-6">
      <input type="hidden" name="quizId" value={quizId} />

      {state.error ? (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {state.error}
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3 border-y border-border py-3 text-sm">
        <span className="text-muted-foreground">
          Nilai lulus minimum:{" "}
          <strong className="text-foreground">{nilaiLulus}%</strong>
        </span>
        <span className="font-mono text-xs text-muted-foreground">
          Terjawab {answeredCount}/{questions.length}
        </span>
      </div>

      <div className="divide-y divide-border rounded-lg border border-border bg-card">
        {questions.map((question, idx) => (
          <div key={question.id} className="space-y-3 p-5">
            <p className="text-base font-medium leading-relaxed text-foreground">
              {idx + 1}. {question.teks}
            </p>
            <fieldset className="space-y-2">
              <legend className="sr-only">
                Pilihan untuk soal {idx + 1}
              </legend>
              {question.pilihan.map((opt) => (
                <label
                  key={opt.index}
                  className="flex cursor-pointer items-start gap-3 rounded-md border border-border px-3.5 py-2.5 text-sm transition-colors hover:bg-muted/50 has-[:checked]:border-primary has-[:checked]:bg-accent/50"
                >
                  <input
                    type="radio"
                    name={`q_${question.id}`}
                    value={opt.index}
                    required
                    onChange={() =>
                      setSelectedMap((prev) => ({
                        ...prev,
                        [question.id]: opt.index,
                      }))
                    }
                    className="mt-0.5 size-4 accent-primary"
                  />
                  <span className="leading-relaxed text-foreground">
                    {opt.teks}
                  </span>
                </label>
              ))}
            </fieldset>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <span className="text-xs text-muted-foreground">
          Penilaian dilakukan otomatis di server.
        </span>
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? "Menilai jawaban..." : "Kirim jawaban kuis"}
        </Button>
      </div>
    </form>
  );
}
