"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { assertAdminSession } from "@/lib/layanan/admin";
import { reviewSubmissionAndIssueCertificate } from "@/lib/layanan/proyek";
import { createAdminClient } from "@/lib/supabase/server";
import {
  courseSchema,
  findSwapPair,
  lessonSchema,
  moduleSchema,
  questionSchema,
  quizSchema,
  reorderSchema,
  slugify,
} from "@/lib/validasi/admin";
import { reviewSubmissionSchema } from "@/lib/validasi/proyek";

const uuidSchema = z.string().uuid("ID tidak valid.");

function revalidateSyllabusCache() {
  revalidateTag("course-syllabus", "max");
}

export interface AdminActionState {
  error?: string;
  success?: string;
}

// --- KURSUS ---

export async function createCourseAction(
  _prev: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  await assertAdminSession();
  const judul = String(formData.get("judul") ?? "");
  const rawSlug = String(formData.get("slug") ?? "").trim();

  const parsed = courseSchema.safeParse({
    judul,
    slug: rawSlug || slugify(judul),
    deskripsi: formData.get("deskripsi"),
    level: formData.get("level"),
    estimasiJam: formData.get("estimasiJam"),
    apaDipelajari: formData.get("apaDipelajari") ?? "",
    prasyarat: formData.get("prasyarat") ?? "",
    status: formData.get("status") ?? "draf",
    modulBerurutan: formData.get("modulBerurutan") === "on",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data kursus tidak valid." };
  }

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("courses")
    .insert({
      judul: parsed.data.judul,
      slug: parsed.data.slug,
      deskripsi: parsed.data.deskripsi,
      level: parsed.data.level,
      estimasi_jam: parsed.data.estimasiJam,
      apa_dipelajari: parsed.data.apaDipelajari,
      prasyarat: parsed.data.prasyarat,
      status: parsed.data.status,
      modul_berurutan: parsed.data.modulBerurutan,
    })
    .select("id")
    .single();

  if (error) {
    return {
      error: error.message.includes("duplicate")
        ? "Slug kursus sudah digunakan."
        : "Gagal membuat kursus.",
    };
  }

  revalidateSyllabusCache();
  revalidatePath("/admin/kursus");
  revalidatePath("/kursus");
  revalidatePath("/");
  redirect(`/admin/kursus/${data.id}`);
}

export async function updateCourseAction(
  _prev: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  await assertAdminSession();
  const courseId = uuidSchema.safeParse(formData.get("courseId"));
  if (!courseId.success) return { error: "ID kursus tidak valid." };

  const parsed = courseSchema.safeParse({
    judul: formData.get("judul"),
    slug: formData.get("slug"),
    deskripsi: formData.get("deskripsi"),
    level: formData.get("level"),
    estimasiJam: formData.get("estimasiJam"),
    apaDipelajari: formData.get("apaDipelajari") ?? "",
    prasyarat: formData.get("prasyarat") ?? "",
    status: formData.get("status"),
    modulBerurutan: formData.get("modulBerurutan") === "on",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data kursus tidak valid." };
  }

  const admin = createAdminClient();
  const { error } = await admin
    .from("courses")
    .update({
      judul: parsed.data.judul,
      slug: parsed.data.slug,
      deskripsi: parsed.data.deskripsi,
      level: parsed.data.level,
      estimasi_jam: parsed.data.estimasiJam,
      apa_dipelajari: parsed.data.apaDipelajari,
      prasyarat: parsed.data.prasyarat,
      status: parsed.data.status,
      modul_berurutan: parsed.data.modulBerurutan,
    })
    .eq("id", courseId.data);

  if (error) {
    return { error: "Gagal menyimpan perubahan kursus." };
  }

  revalidateSyllabusCache();
  revalidatePath(`/admin/kursus/${courseId.data}`);
  revalidatePath("/admin/kursus");
  revalidatePath("/kursus");
  revalidatePath(`/kursus/${parsed.data.slug}`);
  revalidatePath("/");
  return { success: "Perubahan kursus tersimpan." };
}

export async function deleteCourseAction(formData: FormData) {
  await assertAdminSession();
  const courseId = uuidSchema.safeParse(formData.get("courseId"));
  if (!courseId.success) return;

  const admin = createAdminClient();
  // Sertifikat memakai course_id ON DELETE SET NULL dan menyimpan kursus_judul, sehingga sertifikat terbit tetap aman
  await admin.from("courses").delete().eq("id", courseId.data);

  revalidateSyllabusCache();
  revalidatePath("/admin/kursus");
  revalidatePath("/admin");
  revalidatePath("/kursus");
  revalidatePath("/");
  redirect("/admin/kursus");
}

// --- MODUL ---

export async function createModuleAction(formData: FormData) {
  await assertAdminSession();
  const parsed = moduleSchema.safeParse({
    courseId: formData.get("courseId"),
    judul: formData.get("judul"),
  });
  if (!parsed.success) return;

  const admin = createAdminClient();
  const { data: existing } = await admin
    .from("modules")
    .select("urutan")
    .eq("course_id", parsed.data.courseId)
    .order("urutan", { ascending: false })
    .limit(1);

  const nextUrutan = (existing?.[0]?.urutan ?? 0) + 1;
  await admin.from("modules").insert({
    course_id: parsed.data.courseId,
    judul: parsed.data.judul,
    urutan: nextUrutan,
  });

  revalidateSyllabusCache();
  revalidatePath(`/admin/kursus/${parsed.data.courseId}`);
}

export async function updateModuleTitleAction(formData: FormData) {
  await assertAdminSession();
  const moduleId = uuidSchema.safeParse(formData.get("moduleId"));
  const courseId = uuidSchema.safeParse(formData.get("courseId"));
  const judul = z.string().trim().min(2).max(150).safeParse(formData.get("judul"));
  if (!moduleId.success || !courseId.success || !judul.success) return;

  const admin = createAdminClient();
  await admin
    .from("modules")
    .update({ judul: judul.data })
    .eq("id", moduleId.data);

  revalidateSyllabusCache();
  revalidatePath(`/admin/kursus/${courseId.data}`);
  revalidatePath(`/admin/modul/${moduleId.data}`);
}

export async function deleteModuleAction(formData: FormData) {
  await assertAdminSession();
  const moduleId = uuidSchema.safeParse(formData.get("moduleId"));
  const courseId = uuidSchema.safeParse(formData.get("courseId"));
  if (!moduleId.success || !courseId.success) return;

  const admin = createAdminClient();
  revalidateSyllabusCache();
  await admin.from("modules").delete().eq("id", moduleId.data);
  revalidatePath(`/admin/kursus/${courseId.data}`);
}

export async function reorderModuleAction(formData: FormData) {
  await assertAdminSession();
  const courseId = uuidSchema.safeParse(formData.get("courseId"));
  const parsed = reorderSchema.safeParse({
    id: formData.get("moduleId"),
    direction: formData.get("direction"),
  });
  if (!courseId.success || !parsed.success) return;

  const admin = createAdminClient();
  const { data: modules } = await admin
    .from("modules")
    .select("id, urutan")
    .eq("course_id", courseId.data)
    .order("urutan", { ascending: true });

  const swap = findSwapPair(modules ?? [], parsed.data.id, parsed.data.direction);
  if (!swap) return;

  // Tukar urutan lewat nilai sementara positif agar bebas benturan UNIQUE (course_id, urutan)
  const tempOrder = 999999;
  await admin.from("modules").update({ urutan: tempOrder }).eq("id", swap.current.id);
  await admin
    .from("modules")
    .update({ urutan: swap.current.urutan })
    .eq("id", swap.neighbor.id);
  await admin
    .from("modules")
    .update({ urutan: swap.neighbor.urutan })
    .eq("id", swap.current.id);

  revalidatePath(`/admin/kursus/${courseId.data}`);
}

// --- MATERI ---

export async function createLessonAction(formData: FormData) {
  await assertAdminSession();
  const judul = String(formData.get("judul") ?? "");
  const rawSlug = String(formData.get("slug") ?? "").trim();
  const parsed = lessonSchema.safeParse({
    moduleId: formData.get("moduleId"),
    judul,
    slug: rawSlug || slugify(judul),
    kontenMd: formData.get("kontenMd") ?? "## Tujuan Belajar\n\nTulis materi di sini.",
    estimasiMenit: formData.get("estimasiMenit") ?? 5,
    pratinjau: formData.get("pratinjau") === "on",
  });
  if (!parsed.success) return;

  const admin = createAdminClient();
  const { data: existing } = await admin
    .from("lessons")
    .select("urutan")
    .eq("module_id", parsed.data.moduleId)
    .order("urutan", { ascending: false })
    .limit(1);

  const nextUrutan = (existing?.[0]?.urutan ?? 0) + 1;
  const { data } = await admin
    .from("lessons")
    .insert({
      module_id: parsed.data.moduleId,
      judul: parsed.data.judul,
      slug: parsed.data.slug,
      konten_md: parsed.data.kontenMd,
      urutan: nextUrutan,
      estimasi_menit: parsed.data.estimasiMenit,
      pratinjau: parsed.data.pratinjau,
    })
    .select("id")
    .single();

  revalidateSyllabusCache();
  revalidatePath(`/admin/modul/${parsed.data.moduleId}`);
  if (data?.id) {
    redirect(`/admin/materi/${data.id}`);
  }
}

export async function updateLessonAction(
  _prev: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  await assertAdminSession();
  const lessonId = uuidSchema.safeParse(formData.get("lessonId"));
  if (!lessonId.success) return { error: "ID materi tidak valid." };

  const parsed = lessonSchema.safeParse({
    moduleId: formData.get("moduleId"),
    judul: formData.get("judul"),
    slug: formData.get("slug"),
    kontenMd: formData.get("kontenMd") ?? "",
    estimasiMenit: formData.get("estimasiMenit"),
    pratinjau: formData.get("pratinjau") === "on",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data materi tidak valid." };
  }

  const admin = createAdminClient();
  const { error } = await admin
    .from("lessons")
    .update({
      judul: parsed.data.judul,
      slug: parsed.data.slug,
      konten_md: parsed.data.kontenMd,
      estimasi_menit: parsed.data.estimasiMenit,
      pratinjau: parsed.data.pratinjau,
    })
    .eq("id", lessonId.data);

  if (error) {
    return { error: "Gagal menyimpan materi. Pastikan slug unik dalam modul." };
  }

  revalidateSyllabusCache();
  revalidatePath(`/admin/materi/${lessonId.data}`);
  revalidatePath(`/admin/modul/${parsed.data.moduleId}`);
  return { success: "Materi berhasil disimpan." };
}

export async function deleteLessonAction(formData: FormData) {
  await assertAdminSession();
  const lessonId = uuidSchema.safeParse(formData.get("lessonId"));
  const moduleId = uuidSchema.safeParse(formData.get("moduleId"));
  if (!lessonId.success || !moduleId.success) return;

  const admin = createAdminClient();
  await admin.from("lessons").delete().eq("id", lessonId.data);
  revalidateSyllabusCache();
  revalidatePath(`/admin/modul/${moduleId.data}`);
}

export async function reorderLessonAction(formData: FormData) {
  await assertAdminSession();
  const moduleId = uuidSchema.safeParse(formData.get("moduleId"));
  const parsed = reorderSchema.safeParse({
    id: formData.get("lessonId"),
    direction: formData.get("direction"),
  });
  if (!moduleId.success || !parsed.success) return;

  const admin = createAdminClient();
  const { data: lessons } = await admin
    .from("lessons")
    .select("id, urutan")
    .eq("module_id", moduleId.data)
    .order("urutan", { ascending: true });

  const swap = findSwapPair(lessons ?? [], parsed.data.id, parsed.data.direction);
  if (!swap) return;

  await admin
    .from("lessons")
    .update({ urutan: swap.neighbor.urutan })
    .eq("id", swap.current.id);
  await admin
    .from("lessons")
    .update({ urutan: swap.current.urutan })
    .eq("id", swap.neighbor.id);

  revalidateSyllabusCache();
  revalidatePath(`/admin/modul/${moduleId.data}`);
}

// --- KUIS & SOAL ---

export async function upsertQuizAction(formData: FormData) {
  await assertAdminSession();
  const parsed = quizSchema.safeParse({
    moduleId: formData.get("moduleId"),
    judul: formData.get("judul"),
    nilaiLulus: formData.get("nilaiLulus") ?? 70,
  });
  if (!parsed.success) return;

  const admin = createAdminClient();
  const { data: quiz } = await admin
    .from("quizzes")
    .upsert(
      {
        module_id: parsed.data.moduleId,
        judul: parsed.data.judul,
        nilai_lulus: parsed.data.nilaiLulus,
      },
      { onConflict: "module_id" }
    )
    .select("id")
    .single();

  revalidateSyllabusCache();
  revalidatePath(`/admin/modul/${parsed.data.moduleId}`);
  if (quiz?.id) {
    redirect(`/admin/kuis/${quiz.id}`);
  }
}

export async function deleteQuizAction(formData: FormData) {
  await assertAdminSession();
  const quizId = uuidSchema.safeParse(formData.get("quizId"));
  const moduleId = uuidSchema.safeParse(formData.get("moduleId"));
  if (!quizId.success || !moduleId.success) return;

  const admin = createAdminClient();
  await admin.from("quizzes").delete().eq("id", quizId.data);
  revalidateSyllabusCache();
  revalidatePath(`/admin/modul/${moduleId.data}`);
  redirect(`/admin/modul/${moduleId.data}`);
}

function parsePilihanFromFormData(formData: FormData): string[] {
  const rawList = [
    formData.get("pilihan0"),
    formData.get("pilihan1"),
    formData.get("pilihan2"),
    formData.get("pilihan3"),
  ]
    .map((v) => String(v ?? "").trim())
    .filter(Boolean);
  return rawList;
}

export async function createQuestionAction(
  _prev: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  await assertAdminSession();
  const pilihan = parsePilihanFromFormData(formData);
  const parsed = questionSchema.safeParse({
    quizId: formData.get("quizId"),
    teks: formData.get("teks"),
    pilihan,
    jawabanBenar: formData.get("jawabanBenar"),
    penjelasan: formData.get("penjelasan") ?? "",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data soal tidak valid." };
  }

  const admin = createAdminClient();
  const { data: existing } = await admin
    .from("questions")
    .select("urutan")
    .eq("quiz_id", parsed.data.quizId)
    .order("urutan", { ascending: false })
    .limit(1);

  const nextUrutan = (existing?.[0]?.urutan ?? 0) + 1;
  const { error } = await admin.from("questions").insert({
    quiz_id: parsed.data.quizId,
    teks: parsed.data.teks,
    pilihan: parsed.data.pilihan,
    jawaban_benar: parsed.data.jawabanBenar,
    penjelasan: parsed.data.penjelasan,
    urutan: nextUrutan,
  });

  if (error) {
    return { error: "Gagal menambahkan soal." };
  }

  revalidatePath(`/admin/kuis/${parsed.data.quizId}`);
  return { success: "Soal ditambahkan." };
}

export async function deleteQuestionAction(formData: FormData) {
  await assertAdminSession();
  const questionId = uuidSchema.safeParse(formData.get("questionId"));
  const quizId = uuidSchema.safeParse(formData.get("quizId"));
  if (!questionId.success || !quizId.success) return;

  const admin = createAdminClient();
  await admin.from("questions").delete().eq("id", questionId.data);
  revalidatePath(`/admin/kuis/${quizId.data}`);
}

export async function reorderQuestionAction(formData: FormData) {
  await assertAdminSession();
  const quizId = uuidSchema.safeParse(formData.get("quizId"));
  const parsed = reorderSchema.safeParse({
    id: formData.get("questionId"),
    direction: formData.get("direction"),
  });
  if (!quizId.success || !parsed.success) return;

  const admin = createAdminClient();
  const { data: questions } = await admin
    .from("questions")
    .select("id, urutan")
    .eq("quiz_id", quizId.data)
    .order("urutan", { ascending: true });

  const swap = findSwapPair(questions ?? [], parsed.data.id, parsed.data.direction);
  if (!swap) return;

  await admin
    .from("questions")
    .update({ urutan: swap.neighbor.urutan })
    .eq("id", swap.current.id);
  await admin
    .from("questions")
    .update({ urutan: swap.current.urutan })
    .eq("id", swap.neighbor.id);

  revalidatePath(`/admin/kuis/${quizId.data}`);
}

// --- PENILAIAN PROYEK ---

export async function reviewProjectAdminAction(
  _prev: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const session = await assertAdminSession();
  const parsed = reviewSubmissionSchema.safeParse({
    submissionId: formData.get("submissionId"),
    status: formData.get("status"),
    ulasan: formData.get("ulasan"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data penilaian tidak valid." };
  }

  const res = await reviewSubmissionAndIssueCertificate({
    submissionId: parsed.data.submissionId,
    reviewerId: session.userId,
    status: parsed.data.status,
    ulasan: parsed.data.ulasan,
  });

  if (!res.ok) {
    return { error: res.error };
  }

  revalidatePath("/admin/proyek");
  revalidatePath("/admin");
  revalidatePath("/dasbor");

  return {
    success: res.certificateCode
      ? `Proyek diterima. Sertifikat terbit dengan kode ${res.certificateCode}.`
      : "Ulasan revisi proyek berhasil dikirim.",
  };
}

