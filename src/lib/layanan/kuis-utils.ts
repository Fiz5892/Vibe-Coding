export interface QuizQuestionPublic {
  id: string;
  quiz_id: string;
  teks: string;
  pilihan: { index: number; teks: string }[];
  urutan: number;
}

export interface QuizQuestionSecret {
  id: string;
  quiz_id: string;
  teks: string;
  pilihan: string[];
  jawaban_benar: number;
  penjelasan: string;
  urutan: number;
}

export interface GradedQuestionReview {
  questionId: string;
  teks: string;
  pilihan: string[];
  selectedIndex: number | null;
  correctIndex: number;
  isCorrect: boolean;
  penjelasan: string;
}

export interface QuizGradingResult {
  totalQuestions: number;
  correctCount: number;
  skor: number;
  lulus: boolean;
  nilaiLulus: number;
  reviews: GradedQuestionReview[];
}

/**
 * Mengacak urutan pilihan jawaban menggunakan Fisher-Yates dengan index asli terjaga.
 */
export function shuffleChoices(
  pilihan: string[],
  randomFn: () => number = Math.random
): { index: number; teks: string }[] {
  const items = pilihan.map((teks, index) => ({ index, teks }));
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = Math.floor(randomFn() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

/**
 * Memastikan kunci jawaban (jawaban_benar) dan penjelasan tidak pernah dikirim ke klien sebelum kuis dikumpulkan.
 */
export function toPublicQuizQuestions(
  questions: QuizQuestionSecret[],
  randomFn: () => number = Math.random
): QuizQuestionPublic[] {
  return [...questions]
    .sort((a, b) => a.urutan - b.urutan)
    .map((q) => ({
      id: q.id,
      quiz_id: q.quiz_id,
      teks: q.teks,
      pilihan: shuffleChoices(q.pilihan, randomFn),
      urutan: q.urutan,
    }));
}

/**
 * Menilai jawaban kuis di server.
 */
export function gradeQuizSubmission(params: {
  questions: QuizQuestionSecret[];
  answersByQuestionId: Record<string, number>;
  nilaiLulus: number;
}): QuizGradingResult {
  const sortedQuestions = [...params.questions].sort(
    (a, b) => a.urutan - b.urutan
  );
  const totalQuestions = sortedQuestions.length;

  let correctCount = 0;
  const reviews: GradedQuestionReview[] = sortedQuestions.map((q) => {
    const rawSelected = params.answersByQuestionId[q.id];
    const selectedIndex =
      typeof rawSelected === "number" && Number.isInteger(rawSelected)
        ? rawSelected
        : null;
    const isCorrect = selectedIndex === q.jawaban_benar;
    if (isCorrect) {
      correctCount += 1;
    }

    return {
      questionId: q.id,
      teks: q.teks,
      pilihan: q.pilihan,
      selectedIndex,
      correctIndex: q.jawaban_benar,
      isCorrect,
      penjelasan: q.penjelasan,
    };
  });

  const skor =
    totalQuestions === 0
      ? 0
      : Math.round((correctCount / totalQuestions) * 100);
  const lulus = totalQuestions > 0 && skor >= params.nilaiLulus;

  return {
    totalQuestions,
    correctCount,
    skor,
    lulus,
    nilaiLulus: params.nilaiLulus,
    reviews,
  };
}

