"use client";

import { useActionState } from "react";
import {
  submitProjectAction,
  type SubmitProjectState,
} from "@/app/(pelajar)/proyek/[kursus]/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const initialState: SubmitProjectState = {};

export function ProyekSubmissionForm({
  courseId,
  courseSlug,
}: {
  courseId: string;
  courseSlug: string;
}) {
  const [state, action, pending] = useActionState(
    submitProjectAction,
    initialState
  );

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="courseId" value={courseId} />
      <input type="hidden" name="courseSlug" value={courseSlug} />

      {state.error ? (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {state.error}
        </div>
      ) : null}

      {state.success ? (
        <div
          role="status"
          className="rounded-lg border border-success/30 bg-success/10 px-3 py-2 text-sm text-success"
        >
          {state.success}
        </div>
      ) : null}

      <div className="space-y-1.5">
        <Label htmlFor="tautanRepo">Tautan Repositori GitHub</Label>
        <Input
          id="tautanRepo"
          name="tautanRepo"
          type="url"
          required
          placeholder="https://github.com/username/proyek-daftar-tugas"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="tautanDemo">Tautan Demo Aplikasi</Label>
        <Input
          id="tautanDemo"
          name="tautanDemo"
          type="url"
          required
          placeholder="https://proyek-anda.vercel.app"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="catatan">Catatan untuk Penilai (opsional)</Label>
        <Textarea
          id="catatan"
          name="catatan"
          placeholder="Jelaskan fitur utama yang Anda bangun bersama AI, akun uji coba jika ada, atau kendala yang berhasil diselesaikan."
        />
      </div>

      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Mengirim proyek..." : "Kirim proyek akhir"}
      </Button>
    </form>
  );
}

