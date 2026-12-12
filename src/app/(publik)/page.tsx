import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { listPublishedCourses } from "@/lib/layanan/kursus";

async function KursusUnggulanSection() {
  const { courses } = await listPublishedCourses();
  const featured = courses.slice(0, 3);

  if (featured.length === 0) {
    return (
      <p className="py-6 text-sm text-muted-foreground">
        Belum ada kursus yang diterbitkan saat ini.
      </p>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {featured.map((course) => (
        <Link
          key={course.id}
          href={`/kursus/${course.slug}`}
          className="group flex flex-col justify-between rounded-lg border border-border bg-card p-6 transition-colors hover:border-foreground/30"
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
              <Badge variant="secondary">{course.level}</Badge>
              <span>
                ±{course.estimasi_jam} jam · {course.module_count} modul
              </span>
            </div>
            <h3 className="text-lg font-semibold tracking-tight text-card-foreground group-hover:text-primary">
              {course.judul}
            </h3>
            <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
              {course.deskripsi}
            </p>
          </div>
          <div className="mt-6 flex items-center gap-1.5 text-sm font-medium text-primary">
            <span>Lihat silabus</span>
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </div>
        </Link>
      ))}
    </div>
  );
}

export default function BerandaPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
      {/* Hero editorial: kiri fokus pesan, kanan cuplikan nyata materi & prompt */}
      <section className="grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-6">
          <p className="font-mono text-xs font-medium tracking-wider text-primary uppercase">
            Platform Belajar Modul · Bahasa Indonesia
          </p>
          <h1 className="text-3xl font-bold tracking-[-0.03em] text-foreground sm:text-5xl sm:leading-[1.12]">
            Pahami cara kerja software sebelum membangunnya bersama AI.
          </h1>
          <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            BelajarVibe menyusun konsep dasar client-server, web, API,
            database, dan Git dalam modul singkat—agar Anda bisa mengarahkan AI
            dengan jelas dan membaca hasilnya tanpa hafalan syntax.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/kursus"
              className={buttonVariants({ variant: "default", size: "lg" })}
            >
              <span>Mulai belajar gratis</span>
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/daftar"
              className={buttonVariants({ variant: "ghost", size: "lg" })}
            >
              Buat akun
            </Link>
          </div>
        </div>

        {/* Cuplikan nyata materi belajar */}
        <div className="overflow-hidden rounded-lg border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border bg-muted/40 px-4 py-2.5 text-xs text-muted-foreground">
            <span className="font-medium text-foreground">
              Cuplikan Materi · Modul 3: Data dan API
            </span>
            <span className="font-mono">6 menit baca</span>
          </div>
          <div className="space-y-4 p-5 text-sm">
            <div className="space-y-1.5">
              <p className="font-semibold text-foreground">
                Mengapa penilaian kuis harus di server?
              </p>
              <p className="leading-relaxed text-muted-foreground">
                Kode di browser bisa dibuka lewat Inspect Element. Karena itu,
                kunci jawaban hanya boleh dibaca oleh server saat menilai.
              </p>
            </div>
            <pre className="overflow-x-auto rounded-md bg-zinc-950 p-3.5 font-mono text-xs leading-relaxed text-zinc-200">
              <code>{`// Server memvalidasi & menilai jawaban
const skor = gradeQuiz(questions, userAnswers);
return { skor, lulus: skor >= 70 };`}</code>
            </pre>
            <div className="border-l-2 border-primary bg-muted/50 px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground">
              <strong className="text-foreground">Contoh Prompt AI:</strong>{" "}
              &ldquo;Pisahkan alur kuis ini agar kunci jawaban tidak pernah
              terkirim ke browser sebelum tombol kirim ditekan.&rdquo;
            </div>
          </div>
        </div>
      </section>

      {/* Prinsip belajar tanpa kotak berulang */}
      <section className="mt-20 grid gap-8 border-t border-border pt-12 sm:grid-cols-3">
        <div className="space-y-2">
          <p className="font-mono text-xs text-muted-foreground">01</p>
          <h2 className="text-base font-semibold text-foreground">
            Satu konsep, satu materi
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Tiap bacaan dirancang 5–10 menit dengan analogi nyata, contoh kode
            ringkas, dan satu contoh prompt untuk AI.
          </p>
        </div>
        <div className="space-y-2">
          <p className="font-mono text-xs text-muted-foreground">02</p>
          <h2 className="text-base font-semibold text-foreground">
            Latihan dengan pembahasan
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Di setiap akhir modul ada kuis singkat lengkap dengan alasan
            mengapa sebuah jawaban benar atau keliru.
          </p>
        </div>
        <div className="space-y-2">
          <p className="font-mono text-xs text-muted-foreground">03</p>
          <h2 className="text-base font-semibold text-foreground">
            Proyek nyata &amp; sertifikat
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Bangun aplikasi daftar tugas bersama AI, kirimkan repo dan demo
            untuk diulas, lalu raih sertifikat terverifikasi.
          </p>
        </div>
      </section>

      {/* Kursus tersedia */}
      <section className="mt-20 space-y-6 border-t border-border pt-12">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground">
              Kursus Tersedia
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Pilih jalur belajar sesuai tingkat pengalaman Anda.
            </p>
          </div>
          <Link
            href="/kursus"
            className="text-sm font-medium text-primary hover:underline"
          >
            Semua kursus →
          </Link>
        </div>

        <Suspense
          fallback={
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              <div className="h-52 animate-pulse rounded-lg border border-border bg-muted/40" />
            </div>
          }
        >
          <KursusUnggulanSection />
        </Suspense>
      </section>
    </div>
  );
}
