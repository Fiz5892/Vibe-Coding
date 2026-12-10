"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getCurrentUser } from "@/lib/layanan/auth";
import { createOptionalClient } from "@/lib/supabase/server";

const enrollSchema = z.object({
  courseId: z.string().uuid("ID kursus tidak valid."),
  courseSlug: z.string().min(1),
  firstLessonSlug: z.string().optional(),
});

export async function enrollCourseAction(formData: FormData) {
  const parsed = enrollSchema.safeParse({
    courseId: formData.get("courseId"),
    courseSlug: formData.get("courseSlug"),
    firstLessonSlug: formData.get("firstLessonSlug") || undefined,
  });

  if (!parsed.success) {
    redirect("/kursus");
  }

  const { courseId, courseSlug, firstLessonSlug } = parsed.data;
  const session = await getCurrentUser();

  if (!session) {
    const returnUrl = `/kursus/${courseSlug}?autoEnroll=1`;
    redirect(`/daftar?next=${encodeURIComponent(returnUrl)}`);
  }

  const supabase = await createOptionalClient();
  if (!supabase) {
    redirect(`/kursus/${courseSlug}?error=supabase_belum_siap`);
  }

  const { data: course } = await supabase
    .from("courses")
    .select("id, status")
    .eq("id", courseId)
    .single();

  if (!course || course.status !== "terbit") {
    redirect("/kursus");
  }

  const { error: enrollError } = await supabase.from("enrollments").upsert(
    {
      user_id: session.userId,
      course_id: course.id,
    },
    { onConflict: "user_id,course_id", ignoreDuplicates: true }
  );

  if (enrollError) {
    console.error("Enroll error:", enrollError.code, enrollError.message);
    redirect(`/kursus/${courseSlug}?error=gagal_daftar`);
  }

  revalidatePath(`/kursus/${courseSlug}`);
  revalidatePath("/dasbor");

  if (firstLessonSlug) {
    redirect(`/belajar/${courseSlug}/${firstLessonSlug}`);
  }
  redirect(`/kursus/${courseSlug}`);
}

