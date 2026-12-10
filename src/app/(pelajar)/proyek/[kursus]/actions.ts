"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/layanan/auth";
import { createProjectSubmission } from "@/lib/layanan/proyek";
import { submitProjectSchema } from "@/lib/validasi/proyek";

export interface SubmitProjectState {
  error?: string;
  success?: string;
}

export async function submitProjectAction(
  _prevState: SubmitProjectState,
  formData: FormData
): Promise<SubmitProjectState> {
  const parsed = submitProjectSchema.safeParse({
    courseId: formData.get("courseId"),
    courseSlug: formData.get("courseSlug"),
    tautanRepo: formData.get("tautanRepo"),
    tautanDemo: formData.get("tautanDemo"),
    catatan: formData.get("catatan") ?? "",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data proyek tidak valid." };
  }

  const session = await getCurrentUser();
  if (!session) {
    return { error: "Silakan masuk terlebih dahulu untuk mengirim proyek." };
  }

  const res = await createProjectSubmission({
    userId: session.userId,
    courseId: parsed.data.courseId,
    tautanRepo: parsed.data.tautanRepo,
    tautanDemo: parsed.data.tautanDemo,
    catatan: parsed.data.catatan,
  });

  if (!res.ok) {
    return { error: res.error };
  }

  revalidatePath(`/proyek/${parsed.data.courseSlug}`);
  revalidatePath("/admin/proyek");
  return {
    success: "Proyek berhasil dikirim dan sedang menunggu tinjauan mentor/admin.",
  };
}

