import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowDown, ArrowUp, ChevronLeft } from "lucide-react";
import {
  createModuleAction,
  deleteModuleAction,
  reorderModuleAction,
  updateModuleTitleAction,
} from "@/app/admin/actions";
import { CourseForm } from "@/components/admin/admin-forms";
import { ConfirmDeleteButton } from "@/components/admin/confirm-delete-button";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getAdminCourseDetail } from "@/lib/layanan/admin";

export const metadata: Metadata = {
  title: "Detail Kursus — Admin",
};

async function AdminCourseDetailContent({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const { courseId } = await params;
  const data = await getAdminCourseDetail(courseId);
  if (!data) notFound();

  const { course, modules } = data;

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <Link
          href="/admin/kursus"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="size-4" />
          Daftar kursus
        </Link>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          {course.judul}
        </h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Informasi &amp; Status Kursus</CardTitle>
        </CardHeader>
        <CardContent>
          <CourseForm mode="edit" course={course} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Tambah Modul Baru</CardTitle>
          <CardDescription>
            Modul baru otomatis ditempatkan di urutan terakhir.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            action={createModuleAction}
            className="flex flex-col gap-3 sm:flex-row sm:items-end"
          >
            <input type="hidden" name="courseId" value={course.id} />
            <div className="flex-1 space-y-1.5">
              <Label htmlFor="judul-modul">Judul Modul</Label>
              <Input
                id="judul-modul"
                name="judul"
                required
                placeholder="Contoh: 1. Cara kerja software"
              />
            </div>
            <Button type="submit">Tambah modul</Button>
          </form>
        </CardContent>
      </Card>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-foreground">
          Daftar Modul ({modules.length})
        </h2>

        {modules.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            Belum ada modul pada kursus ini.
          </div>
        ) : (
          <div className="space-y-4">
            {modules.map((mod, idx) => {
              const lessonCount = Array.isArray(mod.lessons)
                ? mod.lessons.length
                : 0;
              const quizObj = Array.isArray(mod.quizzes)
                ? mod.quizzes[0] ?? null
                : mod.quizzes ?? null;

              return (
                <Card key={mod.id}>
                  <CardHeader>
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <form
                        action={updateModuleTitleAction}
                        className="flex flex-1 flex-wrap items-center gap-2"
                      >
                        <input
                          type="hidden"
                          name="courseId"
                          value={course.id}
                        />
                        <input type="hidden" name="moduleId" value={mod.id} />
                        <span className="font-mono text-xs text-muted-foreground">
                          #{mod.urutan}
                        </span>
                        <Input
                          name="judul"
                          defaultValue={mod.judul}
                          className="max-w-sm"
                          required
                        />
                        <Button type="submit" variant="outline" size="sm">
                          Simpan judul
                        </Button>
                      </form>

                      <div className="flex flex-wrap items-center gap-2">
                        <form action={reorderModuleAction}>
                          <input
                            type="hidden"
                            name="courseId"
                            value={course.id}
                          />
                          <input type="hidden" name="moduleId" value={mod.id} />
                          <input type="hidden" name="direction" value="up" />
                          <Button
                            type="submit"
                            variant="outline"
                            size="icon-sm"
                            disabled={idx === 0}
                            aria-label="Naikkan urutan modul"
                          >
                            <ArrowUp className="size-4" />
                          </Button>
                        </form>
                        <form action={reorderModuleAction}>
                          <input
                            type="hidden"
                            name="courseId"
                            value={course.id}
                          />
                          <input type="hidden" name="moduleId" value={mod.id} />
                          <input type="hidden" name="direction" value="down" />
                          <Button
                            type="submit"
                            variant="outline"
                            size="icon-sm"
                            disabled={idx === modules.length - 1}
                            aria-label="Turunkan urutan modul"
                          >
                            <ArrowDown className="size-4" />
                          </Button>
                        </form>
                        <Link
                          href={`/admin/modul/${mod.id}`}
                          className={buttonVariants({ size: "sm" })}
                        >
                          Kelola materi ({lessonCount}) &amp; kuis
                        </Link>
                        <form action={deleteModuleAction}>
                          <input
                            type="hidden"
                            name="courseId"
                            value={course.id}
                          />
                          <input type="hidden" name="moduleId" value={mod.id} />
                          <ConfirmDeleteButton
                            confirmMessage="Hapus modul beserta materinya?"
                            label="Hapus"
                          />
                        </form>
                      </div>
                    </div>
                    <CardDescription>
                      {quizObj
                        ? `Kuis: ${quizObj.judul}`
                        : "Belum ada kuis pada modul ini."}
                    </CardDescription>
                  </CardHeader>
                </Card>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default function AdminCourseDetailPage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  return (
    <Suspense
      fallback={<div className="h-64 animate-pulse rounded-xl bg-muted" />}
    >
      <AdminCourseDetailContent params={params} />
    </Suspense>
  );
}

