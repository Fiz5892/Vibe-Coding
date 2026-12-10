import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { deleteCourseAction } from "@/app/admin/actions";
import { CourseForm } from "@/components/admin/admin-forms";
import { ConfirmDeleteButton } from "@/components/admin/confirm-delete-button";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { listAdminCourses } from "@/lib/layanan/admin";

export const metadata: Metadata = {
  title: "Kelola Kursus — Admin",
};

async function AdminKursusContent() {
  const courses = await listAdminCourses();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Kelola Kursus
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Buat, ubah, terbitkan, atau hapus kursus tanpa menyentuh kode.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Buat Kursus Baru</CardTitle>
          <CardDescription>
            Kursus baru dapat disimpan sebagai draf sebelum diterbitkan ke
            katalog publik.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CourseForm mode="create" />
        </CardContent>
      </Card>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-foreground">
          Daftar Kursus ({courses.length})
        </h2>

        {courses.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            Belum ada kursus. Buat kursus pertama lewat formulir di atas.
          </div>
        ) : (
          <div className="space-y-4">
            {courses.map((course) => {
              const moduleCount = Array.isArray(course.modules)
                ? course.modules.length
                : 0;
              return (
                <Card key={course.id}>
                  <CardHeader>
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge
                            variant={
                              course.status === "terbit"
                                ? "success"
                                : "secondary"
                            }
                          >
                            {course.status}
                          </Badge>
                          <Badge variant="outline">{course.level}</Badge>
                          <span className="text-xs text-muted-foreground">
                            {moduleCount} modul · ±{course.estimasi_jam} jam
                          </span>
                        </div>
                        <CardTitle className="text-lg">{course.judul}</CardTitle>
                        <CardDescription>/{course.slug}</CardDescription>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/admin/kursus/${course.id}`}
                          className={buttonVariants({ size: "sm" })}
                        >
                          Kelola modul &amp; detail
                        </Link>
                        <form action={deleteCourseAction}>
                          <input
                            type="hidden"
                            name="courseId"
                            value={course.id}
                          />
                          <ConfirmDeleteButton
                            confirmMessage="Hapus kursus? Sertifikat terbit tetap aman."
                            label="Hapus kursus"
                          />
                        </form>
                      </div>
                    </div>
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

export default function AdminKursusPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <div className="h-64 animate-pulse rounded-xl bg-muted" />
        </div>
      }
    >
      <AdminKursusContent />
    </Suspense>
  );
}

