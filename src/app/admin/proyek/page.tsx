import type { Metadata } from "next";
import { Suspense } from "react";
import { ReviewProjectForm } from "@/components/admin/admin-forms";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { listAdminSubmissions } from "@/lib/layanan/admin";
import type { SubmissionStatus } from "@/types/database";

export const metadata: Metadata = {
  title: "Antrean Penilaian Proyek — Admin",
};

function renderSubmissionBadge(status: SubmissionStatus) {
  if (status === "diterima") return <Badge variant="success">Diterima</Badge>;
  if (status === "perlu_revisi")
    return <Badge variant="destructive">Perlu Revisi</Badge>;
  return <Badge variant="warning">Menunggu</Badge>;
}

async function AdminProyekContent() {
  const submissions = await listAdminSubmissions();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Antrean Penilaian Proyek Akhir
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Tinjau repositori dan demo aplikasi pelajar. Menyetujui proyek akan
          otomatis menerbitkan sertifikat.
        </p>
      </div>

      {submissions.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          Belum ada proyek yang dikirimkan oleh pelajar.
        </div>
      ) : (
        <div className="space-y-4">
          {submissions.map((item) => (
            <Card key={item.id}>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {renderSubmissionBadge(item.status)}
                    <Badge variant="outline">{item.kursusJudul}</Badge>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {new Date(item.created_at).toLocaleString("id-ID", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </span>
                </div>
                <CardTitle className="mt-2 text-lg">
                  {item.pelajarNama}
                </CardTitle>
                <CardDescription>
                  {item.catatan || "Tidak ada catatan tambahan."}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div className="grid gap-2 sm:grid-cols-2">
                  <div>
                    <span className="text-xs text-muted-foreground">
                      Repositori:
                    </span>
                    <a
                      href={item.tautan_repo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block truncate font-medium text-primary hover:underline"
                    >
                      {item.tautan_repo}
                    </a>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground">Demo:</span>
                    <a
                      href={item.tautan_demo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block truncate font-medium text-primary hover:underline"
                    >
                      {item.tautan_demo}
                    </a>
                  </div>
                </div>

                <ReviewProjectForm
                  submissionId={item.id}
                  defaultStatus={item.status}
                  defaultUlasan={item.ulasan}
                />
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AdminProyekPage() {
  return (
    <Suspense
      fallback={<div className="h-64 animate-pulse rounded-xl bg-muted" />}
    >
      <AdminProyekContent />
    </Suspense>
  );
}

