"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/layanan/auth";
import { sanitizeRedirectPath } from "@/lib/supabase/middleware";
import { createOptionalClient } from "@/lib/supabase/server";
import { markLessonCompleteSchema } from "@/lib/validasi/kuis";

export async function markLessonCompleteAction(formData: FormData) {
  const parsed = markLessonCompleteSchema.safeParse({
    lessonId: formData.get("lessonId"),
    courseSlug: formData.get("courseSlug"),
    nextHref: formData.get("nextHref") || undefined,
  });

  if (!parsed.success) {
    redirect("/dasbor");
  }

  const session = await getCurrentUser();
  if (!session) {
    redirect("/masuk");
  }

  const supabase = await createOptionalClient();
  if (supabase) {
    await supabase.from("lesson_progress").upsert(
      {
        user_id: session.userId,
        lesson_id: parsed.data.lessonId,
      },
      { onConflict: "user_id,lesson_id", ignoreDuplicates: true }
    );
  }

  revalidatePath("/dasbor");
  revalidatePath(`/belajar/${parsed.data.courseSlug}`);

  if (parsed.data.nextHref) {
    redirect(sanitizeRedirectPath(parsed.data.nextHref, "/dasbor"));
  }
}

