import Link from "next/link";
import { Suspense } from "react";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FolderGit2,
  Layers,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { listPublishedCourses } from "@/lib/layanan/kursus";

async function KursusUnggulanSection() {
  const { courses } = await listPublishedCourses();
  const featured = courses.slice(0, 3);

  if (featured.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center text-sm text-muted-foreground">
        Belum ada kursus yang diterbitkan saat ini.
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {featured.map((course) => (
        <Card
          key={course.id}
          className="justify-between transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
        >
          <CardHeader className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <Badge variant="secondary">{course.level}</Badge>
              <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <Clock className="size-3.5" />
                ±{course.estimasi_jam} jam · {course.module_count} modul
              </span>
            </div>
            <CardTitle className="text-lg">{course.judul}</CardTitle>
            <CardDescription className="line-clamp-3 leading-relaxed">
              {course.deskripsi}
            </CardDescription>
          </CardHeader>
          <CardContent />
          <CardFooter>
            <Link
              href={`/kursus/${course.slug}`}
              className={buttonVariants({
                variant: "default",
                className: "w-full justify-between",
              })}
            >
              <span>Mulai pelajari</span>
              <ArrowRight className="size-4" />
            </Link>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}

export default function BerandaPage() {
  const alurBelajar = [
    {
      langkah: "01",
      judul: "Baca Materi Ringkas",
      deskripsi: "Satu konsep per materi (5–10 menit) dengan analogi dan contoh nyata.",
      icon: BookOpen,
    },
    {
      langkah: "02",
      judul: "Uji di Kuis Modul",
      deskripsi: "Latihan pilihan ganda dengan pembahasan langsung agar paham, bukan menebak.",
      icon: ClipboardCheck,
    },
    {
      langkah: "03",
      judul: "Bangun Proyek Akhir",
      deskripsi: "Praktik membuat aplikasi nyata bersama AI lalu kirimkan repo dan demonya.",
      icon: FolderGit2,
    },
    {
      langkah: "04",
      judul: "Raih Sertifikat",
      deskripsi: "Dapatkan ulasan mentor dan sertifikat dengan kode verifikasi publik.",
      icon: Award,
    },
  ];

  return (
    <div>
      {/* Hero bernuansa hangat dengan pratinjau alur belajar */}
      <section className="border-b border-border/70 bg-gradient-to-b from-primary/6 via-background to-background">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-20 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/8 px-3.5 py-1 text-xs font-medium text-primary">
              <Sparkles className="size-3.5" />
              Belajar Konsep Software untuk Vibe Coding
            </span>
            <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-5xl sm:leading-[1.15]">
              Pahami cara kerja software agar lebih lancar membangun aplikasi bersama AI.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              BelajarVibe membantu pemula IT berbahasa Indonesia menguasai
              fondasi client-server, web, API, database, dan alat developer
              secara runtut—tanpa hafalan syntax.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/kursus"
                className={buttonVariants({ variant: "default", size: "lg" })}
              >
                <span>Jelajahi katalog kursus</span>
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/daftar"
                className={buttonVariants({ variant: "outline", size: "lg" })}
              >
                Buat akun gratis
              </Link>
            </div>
          </div>

          {/* Kartu visual peta belajar */}
          <Card className="border-primary/20 bg-card/95 shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <Badge variant="outline">Peta Belajar Terarah</Badge>
                <span className="text-xs font-medium text-success">
                  100% Bahasa Indonesia
                </span>
              </div>
              <CardTitle className="mt-2 text-lg">
                Dari Nol hingga Proyek Nyata
              </CardTitle>
              <CardDescription>
                Alur terstruktur seperti kursus daring agar Anda tidak bingung
                harus mulai dari mana.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                {
                  label: "1. Cara Kerja Software & Web",
                  status: "Pratinjau terbuka",
                  done: true,
                },
                {
                  label: "2. API, JSON, & Database Aman",
                  status: "Materi + kuis 8 soal",
                  done: true,
                },
                {
                  label: "3. Git, Terminal, & Prompting AI",
                  status: "Contoh prompt siap pakai",
                  done: false,
                },
                {
                  label: "4. Proyek Akhir & Sertifikat",
                  status: "Dinilai & terverifikasi",
                  done: false,
                },
              ].map((step) => (
                <div
                  key={step.label}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/40 px-3.5 py-2.5 text-sm"
                >
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2
                      className={`size-4 shrink-0 ${
                        step.done ? "text-success" : "text-primary"
                      }`}
                    />
                    <span className="font-medium text-foreground">
                      {step.label}
                    </span>
                  </div>
                  <span className="hidden text-xs text-muted-foreground sm:inline">
                    {step.status}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-20 px-4 py-14 sm:px-6 sm:py-16">
        {/* 4 Langkah Alur Belajar */}
        <section className="space-y-8">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">
              Belajar Nyaman, Bertahap, dan Praktis
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              Dirancang agar tidak membosankan: bacaan singkat, blok kode
              interaktif dengan tombol salin, dan latihan langsung di setiap
              akhir modul.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {alurBelajar.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.langkah}
                  className="flex flex-col justify-between space-y-4 rounded-2xl border border-border bg-card p-6 transition-colors hover:border-primary/35"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Icon className="size-5" />
                    </span>
                    <span className="font-mono text-xs font-semibold text-muted-foreground">
                      LANGKAH {item.langkah}
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="text-base font-semibold text-card-foreground">
                      {item.judul}
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {item.deskripsi}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Kursus Unggulan */}
        <section className="space-y-6 border-t border-border pt-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-primary">
                <Layers className="size-3.5" />
                Kurikulum Pilihan
              </div>
              <h2 className="text-2xl font-semibold tracking-tight text-foreground">
                Kursus Unggulan
              </h2>
              <p className="text-sm text-muted-foreground">
                Mulai dari dasar sebelum membangun aplikasi Anda sendiri bersama
                AI.
              </p>
            </div>
            <Link
              href="/kursus"
              className="text-sm font-medium text-primary hover:underline"
            >
              Lihat semua kursus →
            </Link>
          </div>

          <Suspense
            fallback={
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                <div className="h-56 animate-pulse rounded-2xl border border-border bg-card" />
              </div>
            }
          >
            <KursusUnggulanSection />
          </Suspense>
        </section>
      </div>
    </div>
  );
}
