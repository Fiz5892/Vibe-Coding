import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ChevronLeft } from "lucide-react";
import { LessonEditorForm } from "@/components/admin/admin-forms";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getAdminLessonDetail } from "@/lib/layanan/admin";

export const metadata: Metadata = {
  title: "Editor Materi Markdown — Admin",
};

async function AdminMateriContent({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  const { lessonId } = await params;
  const lesson = await getAdminLessonDetail(lessonId);
  if (!lesson) notFound();

  const modObj = Array.isArray(lesson.modules)
    ? lesson.modules[0]
    : lesson.modules;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Link
          href={`/admin/modul/${lesson.module_id}`}
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="size-4" />
          Kembali ke {modObj?.judul ?? "Modul"}
        </Link>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Edit Materi: {lesson.judul}
        </h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            Editor Markdown &amp; Pratinjau Berdampingan
          </CardTitle>
        </CardHeader>
        <CardContent>
          <LessonEditorForm lesson={lesson} />
        </CardContent>
      </Card>
    </div>
  );
}

export default function AdminMateriPage({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  return (
    <Suspense
      fallback={<div className="h-96 animate-pulse rounded-xl bg-muted" />}
    >
      <AdminMateriContent params={params} />
    </Suspense>
  );
}

