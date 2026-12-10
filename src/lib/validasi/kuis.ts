import { z } from "zod";

export const markLessonCompleteSchema = z.object({
  lessonId: z.string().uuid("ID materi tidak valid."),
  courseSlug: z.string().min(1),
  nextHref: z.string().optional(),
});

export const submitQuizSchema = z.object({
  quizId: z.string().uuid("ID kuis tidak valid."),
  answers: z.record(z.string().uuid(), z.number().int().min(0)),
});

