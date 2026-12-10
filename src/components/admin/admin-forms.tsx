"use client";

import { useActionState } from "react";
import {
  createCourseAction,
  createQuestionAction,
  reviewProjectAdminAction,
  updateCourseAction,
  updateLessonAction,
  type AdminActionState,
} from "@/app/admin/actions";
import { MarkdownEditor } from "@/components/admin/markdown-editor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { CourseLevel, CourseStatus } from "@/types/database";

const initialState: AdminActionState = {};

function AdminStatusBanner({ state }: { state: AdminActionState }) {
  if (state.error) {
    return (
      <div
        role="alert"
        className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
      >
        {state.error}
      </div>
    );
  }
  if (state.success) {
    return (
      <div
        role="status"
        className="rounded-lg border border-success/30 bg-success/10 px-3 py-2 text-sm text-success"
      >
        {state.success}
      </div>
    );
  }
  return null;
}

export function CourseForm({
  mode,
  course,
}: {
  mode: "create" | "edit";
  course?: {
    id: string;
    judul: string;
    slug: string;
    deskripsi: string;
    level: CourseLevel;
    estimasi_jam: number;
    apa_dipelajari: string;
    prasyarat: string;
    status: CourseStatus;
    modul_berurutan: boolean;
  };
}) {
  const [state, action, pending] = useActionState(
    mode === "create" ? createCourseAction : updateCourseAction,
    initialState
  );

  return (
    <form action={action} className="space-y-4">
      {course ? (
        <input type="hidden" name="courseId" value={course.id} />
      ) : null}
      <AdminStatusBanner state={state} />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="judul">Judul Kursus</Label>
          <Input
            id="judul"
            name="judul"
            required
            defaultValue={course?.judul ?? ""}
            placeholder="Contoh: Dasar Vibe Coding"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="slug">Slug URL</Label>
          <Input
            id="slug"
            name="slug"
            defaultValue={course?.slug ?? ""}
            placeholder="otomatis-dari-judul-jika-kosong"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="deskripsi">Deskripsi Singkat</Label>
        <Textarea
          id="deskripsi"
          name="deskripsi"
          required
          defaultValue={course?.deskripsi ?? ""}
          placeholder="Ringkasan apa yang akan dibangun dan dipelajari di kursus ini."
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="level">Level</Label>
          <select
            id="level"
            name="level"
            defaultValue={course?.level ?? "Pemula"}
            className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
          >
            <option value="Pemula">Pemula</option>
            <option value="Menengah">Menengah</option>
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="estimasiJam">Estimasi Jam</Label>
          <Input
            id="estimasiJam"
            name="estimasiJam"
            type="number"
            min={1}
            required
            defaultValue={course?.estimasi_jam ?? 12}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="status">Status</Label>
          <select
            id="status"
            name="status"
            defaultValue={course?.status ?? "draf"}
            className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
          >
            <option value="draf">Draf</option>
            <option value="terbit">Terbit</option>
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="apaDipelajari">
          Apa yang Dipelajari (pisahkan dengan titik koma ;)
        </Label>
        <Textarea
          id="apaDipelajari"
          name="apaDipelajari"
          defaultValue={course?.apa_dipelajari ?? ""}
          placeholder="Poin 1; Poin 2; Poin 3"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="prasyarat">Prasyarat</Label>
        <Input
          id="prasyarat"
          name="prasyarat"
          defaultValue={course?.prasyarat ?? ""}
          placeholder="Contoh: Bisa mengoperasikan browser."
        />
      </div>

      <label className="flex items-center gap-2 text-sm text-foreground">
        <input
          type="checkbox"
          name="modulBerurutan"
          defaultChecked={course?.modul_berurutan ?? true}
          className="size-4 accent-primary"
        />
        <span>
          Modul berurutan (wajib lulus kuis modul sebelumnya untuk lanjut)
        </span>
      </label>

      <Button type="submit" disabled={pending}>
        {pending
          ? "Menyimpan..."
          : mode === "create"
            ? "Buat kursus"
            : "Simpan perubahan kursus"}
      </Button>
    </form>
  );
}

export function LessonEditorForm({
  lesson,
}: {
  lesson: {
    id: string;
    module_id: string;
    judul: string;
    slug: string;
    konten_md: string;
    estimasi_menit: number;
    pratinjau: boolean;
  };
}) {
  const [state, action, pending] = useActionState(
    updateLessonAction,
    initialState
  );

  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="lessonId" value={lesson.id} />
      <input type="hidden" name="moduleId" value={lesson.module_id} />
      <AdminStatusBanner state={state} />

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="judul">Judul Materi</Label>
          <Input
            id="judul"
            name="judul"
            required
            defaultValue={lesson.judul}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="estimasiMenit">Estimasi Menit</Label>
          <Input
            id="estimasiMenit"
            name="estimasiMenit"
            type="number"
            min={1}
            required
            defaultValue={lesson.estimasi_menit}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 sm:items-end">
        <div className="space-y-1.5">
          <Label htmlFor="slug">Slug Materi</Label>
          <Input id="slug" name="slug" required defaultValue={lesson.slug} />
        </div>
        <label className="flex h-9 items-center gap-2 text-sm text-foreground">
          <input
            type="checkbox"
            name="pratinjau"
            defaultChecked={lesson.pratinjau}
            className="size-4 accent-primary"
          />
          <span>Jadikan materi pratinjau gratis (terbuka untuk pengunjung)</span>
        </label>
      </div>

      <MarkdownEditor name="kontenMd" defaultValue={lesson.konten_md} />

      <div className="flex justify-end">
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? "Menyimpan materi..." : "Simpan materi"}
        </Button>
      </div>
    </form>
  );
}

export function CreateQuestionForm({ quizId }: { quizId: string }) {
  const [state, action, pending] = useActionState(
    createQuestionAction,
    initialState
  );

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="quizId" value={quizId} />
      <AdminStatusBanner state={state} />

      <div className="space-y-1.5">
        <Label htmlFor="teks">Pertanyaan</Label>
        <Textarea
          id="teks"
          name="teks"
          required
          placeholder="Tulis pertanyaan pilihan ganda..."
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {[0, 1, 2, 3].map((idx) => (
          <div key={idx} className="space-y-1">
            <Label htmlFor={`pilihan${idx}`}>
              Pilihan {String.fromCharCode(65 + idx)}{" "}
              {idx < 2 ? "(wajib)" : "(opsional)"}
            </Label>
            <Input
              id={`pilihan${idx}`}
              name={`pilihan${idx}`}
              required={idx < 2}
              placeholder={`Teks pilihan ${String.fromCharCode(65 + idx)}`}
            />
          </div>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="jawabanBenar">Jawaban Benar</Label>
          <select
            id="jawabanBenar"
            name="jawabanBenar"
            defaultValue="0"
            className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
          >
            <option value="0">Pilihan A</option>
            <option value="1">Pilihan B</option>
            <option value="2">Pilihan C</option>
            <option value="3">Pilihan D</option>
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="penjelasan">Penjelasan Jawaban</Label>
          <Input
            id="penjelasan"
            name="penjelasan"
            placeholder="Mengapa jawaban tersebut benar..."
          />
        </div>
      </div>

      <Button type="submit" disabled={pending}>
        {pending ? "Menambahkan..." : "Tambah soal"}
      </Button>
    </form>
  );
}

export function ReviewProjectForm({
  submissionId,
  defaultStatus,
  defaultUlasan,
}: {
  submissionId: string;
  defaultStatus: string;
  defaultUlasan: string;
}) {
  const [state, action, pending] = useActionState(
    reviewProjectAdminAction,
    initialState
  );

  return (
    <form action={action} className="space-y-3 border-t border-border pt-4">
      <input type="hidden" name="submissionId" value={submissionId} />
      <AdminStatusBanner state={state} />

      <div className="grid gap-3 sm:grid-cols-[200px_1fr]">
        <div className="space-y-1">
          <Label htmlFor={`status-${submissionId}`}>Keputusan</Label>
          <select
            id={`status-${submissionId}`}
            name="status"
            defaultValue={
              defaultStatus === "perlu_revisi" ? "perlu_revisi" : "diterima"
            }
            className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
          >
            <option value="diterima">Diterima (terbitkan sertifikat)</option>
            <option value="perlu_revisi">Perlu Revisi</option>
          </select>
        </div>
        <div className="space-y-1">
          <Label htmlFor={`ulasan-${submissionId}`}>Ulasan Mentor</Label>
          <Input
            id={`ulasan-${submissionId}`}
            name="ulasan"
            required
            minLength={3}
            defaultValue={defaultUlasan}
            placeholder="Tulis apresiasi atau catatan perbaikan untuk pelajar..."
          />
        </div>
      </div>

      <Button type="submit" size="sm" disabled={pending}>
        {pending ? "Menyimpan penilaian..." : "Simpan penilaian"}
      </Button>
    </form>
  );
}

