import { describe, expect, it } from "vitest";
import {
  gradeQuizSubmission,
  toPublicQuizQuestions,
  type QuizQuestionSecret,
} from "@/lib/layanan/kuis-utils";
import type { ModuleWithLessons } from "@/lib/layanan/kursus-utils";
import {
  calculateModuleProgress,
  calculateProgressPercentage,
  findResumeLessonSlug,
  getLockedLessonIds,
  getLockedModuleIds,
  getLockedQuizIds,
} from "@/lib/layanan/progres-utils";

const sampleModules: ModuleWithLessons[] = [
  {
    id: "m1",
    course_id: "c1",
    judul: "Modul 1",
    urutan: 1,
    quiz_id: "q1",
    quiz_judul: "Kuis 1",
    lessons: [
      {
        id: "l1",
        module_id: "m1",
        slug: "materi-1",
        judul: "Materi 1",
        urutan: 1,
        estimasi_menit: 5,
        pratinjau: true,
      },
      {
        id: "l2",
        module_id: "m1",
        slug: "materi-2",
        judul: "Materi 2",
        urutan: 2,
        estimasi_menit: 5,
        pratinjau: false,
      },
    ],
  },
  {
    id: "m2",
    course_id: "c1",
    judul: "Modul 2",
    urutan: 2,
    quiz_id: "q2",
    quiz_judul: "Kuis 2",
    lessons: [
      {
        id: "l3",
        module_id: "m2",
        slug: "materi-3",
        judul: "Materi 3",
        urutan: 1,
        estimasi_menit: 5,
        pratinjau: false,
      },
    ],
  },
  {
    id: "m3",
    course_id: "c1",
    judul: "Modul 3",
    urutan: 3,
    quiz_id: null,
    quiz_judul: null,
    lessons: [
      {
        id: "l4",
        module_id: "m3",
        slug: "materi-4",
        judul: "Materi 4",
        urutan: 1,
        estimasi_menit: 5,
        pratinjau: false,
      },
    ],
  },
];

const sampleQuestions: QuizQuestionSecret[] = Array.from(
  { length: 10 },
  (_, idx) => ({
    id: `quest-${idx + 1}`,
    quiz_id: "q1",
    teks: `Pertanyaan ${idx + 1}`,
    pilihan: ["Pilihan A", "Pilihan B", "Pilihan C", "Pilihan D"],
    jawaban_benar: 1,
    penjelasan: `Penjelasan soal ${idx + 1}`,
    urutan: idx + 1,
  })
);

describe("Fase 3: Perhitungan Progres & Pembukaan Modul (F-04 & F-05)", () => {
  it("menghitung persentase progres secara akurat termasuk kasus kosong dan duplikat", () => {
    expect(calculateProgressPercentage(0, 0)).toBe(0);
    expect(calculateProgressPercentage(0, 4)).toBe(0);
    expect(calculateProgressPercentage(1, 4)).toBe(25);
    expect(calculateProgressPercentage(3, 4)).toBe(75);
    expect(calculateProgressPercentage(4, 4)).toBe(100);
    // Jika terjadi duplikasi hitungan, tidak melebihi 100%
    expect(calculateProgressPercentage(5, 4)).toBe(100);
  });

  it("menentukan materi lanjutan ke materi pertama yang belum selesai", () => {
    expect(findResumeLessonSlug(sampleModules, [])).toBe("materi-1");
    expect(findResumeLessonSlug(sampleModules, ["l1"])).toBe("materi-2");
    expect(
      findResumeLessonSlug(sampleModules, ["l1", "l2", "l3", "l4"])
    ).toBe("materi-4");
  });

  it("mengunci modul berikutnya hingga kuis modul sebelumnya lulus", () => {
    expect(getLockedModuleIds(sampleModules, [], true)).toEqual(["m2", "m3"]);
    expect(getLockedModuleIds(sampleModules, ["q1"], true)).toEqual(["m3"]);
    expect(getLockedModuleIds(sampleModules, ["q1", "q2"], true)).toEqual([]);
    expect(getLockedModuleIds(sampleModules, [], false)).toEqual([]);
  });

  it("menghitung progres per bab/modul secara akurat", () => {
    expect(calculateModuleProgress([], ["l1"])).toEqual({
      completed: 0,
      total: 0,
      percentage: 0,
    });
    expect(calculateModuleProgress(sampleModules[0].lessons, [])).toEqual({
      completed: 0,
      total: 2,
      percentage: 0,
    });
    expect(calculateModuleProgress(sampleModules[0].lessons, ["l1"])).toEqual({
      completed: 1,
      total: 2,
      percentage: 50,
    });
    expect(
      calculateModuleProgress(sampleModules[0].lessons, ["l1", "l2", "l3"])
    ).toEqual({
      completed: 2,
      total: 2,
      percentage: 100,
    });
  });

  it("mengunci materi berikutnya hingga materi sebelumnya selesai saat modul_berurutan aktif", () => {
    expect(getLockedLessonIds(sampleModules, [], [], true)).toEqual([
      "l2",
      "l3",
      "l4",
    ]);
    expect(getLockedLessonIds(sampleModules, ["l1"], [], true)).toEqual([
      "l3",
      "l4",
    ]);
    expect(getLockedLessonIds(sampleModules, ["l1", "l2"], ["q1"], true)).toEqual(
      ["l4"]
    );
    expect(
      getLockedLessonIds(
        sampleModules,
        ["l1", "l2", "l3", "l4"],
        ["q1", "q2"],
        true
      )
    ).toEqual([]);
    expect(getLockedLessonIds(sampleModules, [], [], false)).toEqual([]);
  });

  it("mengunci kuis modul hingga seluruh materi di modul tersebut selesai", () => {
    expect(getLockedQuizIds(sampleModules, [], [], true)).toEqual(["q1", "q2"]);
    expect(getLockedQuizIds(sampleModules, ["l1"], [], true)).toEqual([
      "q1",
      "q2",
    ]);
    expect(getLockedQuizIds(sampleModules, ["l1", "l2"], [], true)).toEqual([
      "q2",
    ]);
    expect(
      getLockedQuizIds(sampleModules, ["l1", "l2", "l3"], ["q1"], true)
    ).toEqual([]);
    expect(getLockedQuizIds(sampleModules, [], [], false)).toEqual([]);
  });
});

describe("Fase 3: Penilaian Kuis di Server & Keamanan Kunci Jawaban (F-05)", () => {
  it("tidak menyertakan jawaban_benar maupun penjelasan saat mengirim soal ke klien", () => {
    const publicQuestions = toPublicQuizQuestions(sampleQuestions);
    expect(publicQuestions).toHaveLength(10);

    for (const q of publicQuestions) {
      expect(q).not.toHaveProperty("jawaban_benar");
      expect(q).not.toHaveProperty("penjelasan");
      expect(q.pilihan).toHaveLength(4);
      expect(q.pilihan.map((p) => p.index).sort()).toEqual([0, 1, 2, 3]);
    }
  });

  it("menilai kuis: kasus semua salah, semua benar, tepat di batas lulus, dan di bawah batas", () => {
    // 1. Semua salah -> 0%, tidak lulus
    const allWrong = gradeQuizSubmission({
      questions: sampleQuestions,
      answersByQuestionId: Object.fromEntries(
        sampleQuestions.map((q) => [q.id, 0])
      ),
      nilaiLulus: 70,
    });
    expect(allWrong.skor).toBe(0);
    expect(allWrong.lulus).toBe(false);

    // 2. Semua benar -> 100%, lulus
    const allRight = gradeQuizSubmission({
      questions: sampleQuestions,
      answersByQuestionId: Object.fromEntries(
        sampleQuestions.map((q) => [q.id, 1])
      ),
      nilaiLulus: 70,
    });
    expect(allRight.skor).toBe(100);
    expect(allRight.lulus).toBe(true);

    // 3. Tepat di batas lulus (7 dari 10 = 70%) -> lulus
    const exactPassAnswers = Object.fromEntries(
      sampleQuestions.map((q, idx) => [q.id, idx < 7 ? 1 : 0])
    );
    const exactPass = gradeQuizSubmission({
      questions: sampleQuestions,
      answersByQuestionId: exactPassAnswers,
      nilaiLulus: 70,
    });
    expect(exactPass.skor).toBe(70);
    expect(exactPass.lulus).toBe(true);

    // 4. Tepat di bawah batas (6 dari 10 = 60%, atau batas custom 80%) -> tidak lulus
    const belowCustomPass = gradeQuizSubmission({
      questions: sampleQuestions,
      answersByQuestionId: exactPassAnswers,
      nilaiLulus: 80,
    });
    expect(belowCustomPass.skor).toBe(70);
    expect(belowCustomPass.lulus).toBe(false);
  });
});

