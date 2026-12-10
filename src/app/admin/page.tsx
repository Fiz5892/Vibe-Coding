import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Award, BookOpen, ClipboardList, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getAdminSummary } from "@/lib/layanan/admin";

export const metadata: Metadata = {
  title: "Ringkasan Admin",
};

async function AdminSummaryContent() {
  const summary = await getAdminSummary();

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Ringkasan Platform
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Statistik pengguna, pendaftar per kursus, dan antrean proyek akhir.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/kursus" className={buttonVariants()}>
            Kelola kursus
          </Link>
          <Link
            href="/admin/proyek"
            className={buttonVariants({ variant: "outline" })}
          >
            Antrean proyek ({summary.pendingSubmissions})
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription>Total Pengguna</CardDescription>
            <Users className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{summary.totalUsers}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription>Total Kursus</CardDescription>
            <BookOpen className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{summary.totalCourses}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription>Proyek Menunggu</CardDescription>
            <ClipboardList className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{summary.pendingSubmissions}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription>Sertifikat Terbit</CardDescription>
            <Award className="size-4 text-success" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{summary.totalCertificates}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            Pendaftar &amp; Kelulusan per Kursus
          </CardTitle>
        </CardHeader>
        <CardContent>
          {summary.courseStats.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Belum ada kursus yang dibuat.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-muted-foreground">
                    <th className="py-2 pr-4 font-medium">Kursus</th>
                    <th className="py-2 pr-4 font-medium">Status</th>
                    <th className="py-2 pr-4 font-medium">Pendaftar</th>
                    <th className="py-2 pr-4 font-medium">Lulus</th>
                    <th className="py-2 font-medium">Persentase Lulus</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {summary.courseStats.map((stat) => (
                    <tr key={stat.courseId}>
                      <td className="py-3 pr-4 font-medium">
                        <Link
                          href={`/admin/kursus/${stat.courseId}`}
                          className="text-primary hover:underline"
                        >
                          {stat.judul}
                        </Link>
                      </td>
                      <td className="py-3 pr-4">
                        <Badge
                          variant={
                            stat.status === "terbit" ? "success" : "secondary"
                          }
                        >
                          {stat.status}
                        </Badge>
                      </td>
                      <td className="py-3 pr-4">{stat.enrollmentsCount}</td>
                      <td className="py-3 pr-4">{stat.certificatesCount}</td>
                      <td className="py-3">{stat.passRatePercent}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <div className="h-24 animate-pulse rounded-xl bg-muted" />
          <div className="h-64 animate-pulse rounded-xl bg-muted" />
        </div>
      }
    >
      <AdminSummaryContent />
    </Suspense>
  );
}

