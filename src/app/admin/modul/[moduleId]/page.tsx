import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowDown, ArrowUp, ChevronLeft } from "lucide-react";
import {
  createLessonAction,
  deleteLessonAction,
  reorderLessonAction,
  upsertQuizAction,
} from "@/app/admin/actions";
import { ConfirmDeleteButton } from "@/components/admin/confirm-delete-button";
import { Badge } from "@/components/ui/badge";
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
import { getAdminModuleDetail } from "@/lib/layanan/admin";

export const metadata: Metadata = {
  title: "Kelola Modul — Admin",
};

async function AdminModulContent({
  params,
}: {
  params: Promise<{ moduleId: string }>;
}) {
  const { moduleId } = await params;
  const data = await getAdminModuleDetail(moduleId);
  if (!data) notFound();

  const { module: mod, lessons, quiz } = data;
  const courseObj = Array.isArray(mod.courses) ? mod.courses[0] : mod.courses;

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <Link
          href={`/admin/kursus/${mod.course_id}`}
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="size-4" />
          Kembali ke {courseObj?.judul ?? "Kursus"}
        </Link>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          {mod.judul}
        </h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Tambah Materi Baru</CardTitle>
            <CardDescription>
              Setelah dibuat, Anda langsung diarahkan ke editor Markdown.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={createLessonAction} className="space-y-3">
              <input type="hidden" name="moduleId" value={mod.id} />
              <div className="space-y-1.5">
                <Label htmlFor="judul-materi">Judul Materi</Label>
                <Input
                  id="judul-materi"
                  name="judul"
                  required
                  placeholder="Contoh: Apa itu API"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="slug-materi">Slug (opsional)</Label>
                  <Input
                    id="slug-materi"
                    name="slug"
                    placeholder="otomatis-dari-judul"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="estimasiMenit">Estimasi Menit</Label>
                  <Input
                    id="estimasiMenit"
                    name="estimasiMenit"
                    type="number"
                    min={1}
                    defaultValue={6}
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  name="pratinjau"
                  className="size-4 accent-primary"
                />
                <span>Materi pratinjau gratis</span>
              </label>
              <Button type="submit">Buat &amp; edit materi</Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Kuis Akhir Modul</CardTitle>
            <CardDescription>
              Setiap modul dapat memiliki satu kuis pilihan ganda.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form action={upsertQuizAction} className="space-y-3">
              <input type="hidden" name="moduleId" value={mod.id} />
              <div className="space-y-1.5">
                <Label htmlFor="judul-kuis">Judul Kuis</Label>
                <Input
                  id="judul-kuis"
                  name="judul"
                  required
                  defaultValue={quiz?.judul ?? `Kuis ${mod.judul}`}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="nilaiLulus">Nilai Lulus (%)</Label>
                <Input
                  id="nilaiLulus"
                  name="nilaiLulus"
                  type="number"
                  min={1}
                  max={100}
                  defaultValue={quiz?.nilai_lulus ?? 70}
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <Button type="submit">
                  {quiz ? "Simpan & kelola soal" : "Buat kuis modul"}
                </Button>
                {quiz ? (
                  <Link
                    href={`/admin/kuis/${quiz.id}`}
                    className={buttonVariants({ variant: "outline" })}
                  >
                    Buka daftar soal
                  </Link>
                ) : null}
              </div>
            </form>
          </CardContent>
        </Card>
      </div>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-foreground">
          Daftar Materi ({lessons.length})
        </h2>

        {lessons.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            Belum ada materi di modul ini.
          </div>
        ) : (
          <div className="space-y-3">
            {lessons.map((lesson, idx) => (
              <Card key={lesson.id}>
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-muted-foreground">
                          #{lesson.urutan}
                        </span>
                        <CardTitle className="text-base">
                          {lesson.judul}
                        </CardTitle>
                        {lesson.pratinjau ? (
                          <Badge variant="outline">Pratinjau</Badge>
                        ) : null}
                      </div>
                      <CardDescription>
                        /{lesson.slug} · ±{lesson.estimasi_menit} menit
                      </CardDescription>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <form action={reorderLessonAction}>
                        <input type="hidden" name="moduleId" value={mod.id} />
                        <input type="hidden" name="lessonId" value={lesson.id} />
                        <input type="hidden" name="direction" value="up" />
                        <Button
                          type="submit"
                          variant="outline"
                          size="icon-sm"
                          disabled={idx === 0}
                          aria-label="Naikkan urutan materi"
                        >
                          <ArrowUp className="size-4" />
                        </Button>
                      </form>
                      <form action={reorderLessonAction}>
                        <input type="hidden" name="moduleId" value={mod.id} />
                        <input type="hidden" name="lessonId" value={lesson.id} />
                        <input type="hidden" name="direction" value="down" />
                        <Button
                          type="submit"
                          variant="outline"
                          size="icon-sm"
                          disabled={idx === lessons.length - 1}
                          aria-label="Turunkan urutan materi"
                        >
                          <ArrowDown className="size-4" />
                        </Button>
                      </form>
                      <Link
                        href={`/admin/materi/${lesson.id}`}
                        className={buttonVariants({ size: "sm" })}
                      >
                        Edit Markdown
                      </Link>
                      <form action={deleteLessonAction}>
                        <input type="hidden" name="moduleId" value={mod.id} />
                        <input type="hidden" name="lessonId" value={lesson.id} />
                        <ConfirmDeleteButton
                          confirmMessage="Hapus materi ini?"
                          label="Hapus"
                        />
                      </form>
                    </div>
                  </div>
                </CardHeader>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default function AdminModulePage({
  params,
}: {
  params: Promise<{ moduleId: string }>;
}) {
  return (
    <Suspense
      fallback={<div className="h-64 animate-pulse rounded-xl bg-muted" />}
    >
      <AdminModulContent params={params} />
    </Suspense>
  );
}

