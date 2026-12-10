"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/layanan/auth";
import { gradeAndRecordQuizAttempt } from "@/lib/layanan/kuis";
import type { QuizGradingResult } from "@/lib/layanan/kuis-utils";
import { submitQuizSchema } from "@/lib/validasi/kuis";

export interface SubmitQuizState {
  error?: string;
  result?: QuizGradingResult;
}

export async function submitQuizAction(
  _prevState: SubmitQuizState,
  formData: FormData
): Promise<SubmitQuizState> {
  const quizId = formData.get("quizId");
  const rawAnswers: Record<string, number> = {};

  for (const [key, value] of formData.entries()) {
    if (key.startsWith("q_") && typeof value === "string") {
      const questionId = key.slice(2);
      const parsedIndex = Number.parseInt(value, 10);
      if (!Number.isNaN(parsedIndex)) {
        rawAnswers[questionId] = parsedIndex;
      }
    }
  }

  const parsed = submitQuizSchema.safeParse({
    quizId,
    answers: rawAnswers,
  });

  if (!parsed.success) {
    return { error: "Format jawaban kuis tidak valid." };
  }

  const session = await getCurrentUser();
  if (!session) {
    return { error: "Silakan masuk terlebih dahulu untuk mengirim kuis." };
  }

  const graded = await gradeAndRecordQuizAttempt({
    quizId: parsed.data.quizId,
    userId: session.userId,
    isAdmin: session.profile.role === "admin",
    answers: parsed.data.answers,
  });

  if (!graded.ok) {
    return { error: graded.error };
  }

  revalidatePath(`/kuis/${parsed.data.quizId}`);
  revalidatePath(`/belajar/${graded.courseSlug}`);
  revalidatePath("/dasbor");

  return { result: graded.result };
}

