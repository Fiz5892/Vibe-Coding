import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function BerandaPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-20">
      <section className="max-w-2xl space-y-6">
        <p className="inline-flex items-center rounded-full border border-border bg-muted px-3 py-1 text-xs font-medium text-foreground">
          Platform Belajar Modul Vibe Coding
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Pahami konsep dasar software agar lebih lancar membangun aplikasi bersama AI.
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
          BelajarVibe membantu pemula IT berbahasa Indonesia memahami cara kerja
          aplikasi, API, database, dan alat developer secara runtut—tanpa
          hafalan syntax.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href="#silabus"
            className={buttonVariants({ variant: "default", size: "lg" })}
          >
            Lihat alur belajar
          </Link>
          <Link
            href="#tentang"
            className={buttonVariants({ variant: "outline", size: "lg" })}
          >
            Tentang BelajarVibe
          </Link>
        </div>
      </section>

      <section
        id="tentang"
        className="mt-16 grid gap-6 border-t border-border pt-12 sm:grid-cols-3"
      >
        <div className="space-y-2 rounded-lg border border-border bg-card p-6">
          <h2 className="text-base font-semibold text-card-foreground">
            Materi Runtut
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Disusun per modul dengan bahasa sederhana, analogi nyata, dan contoh
            prompt AI.
          </p>
        </div>
        <div className="space-y-2 rounded-lg border border-border bg-card p-6">
          <h2 className="text-base font-semibold text-card-foreground">
            Kuis &amp; Progres
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Uji pemahaman di setiap akhir modul dan pantau kemajuan belajar Anda.
          </p>
        </div>
        <div className="space-y-2 rounded-lg border border-border bg-card p-6">
          <h2 className="text-base font-semibold text-card-foreground">
            Proyek &amp; Sertifikat
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Bangun proyek akhir nyata bersama AI, dapatkan ulasan, dan raih
            sertifikat terverifikasi.
          </p>
        </div>
      </section>

      <section id="silabus" className="mt-16 border-t border-border pt-12">
        <div className="max-w-2xl space-y-3">
          <h2 className="text-xl font-semibold tracking-tight text-foreground">
            Kursus Perdana: Dasar Vibe Coding
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            Terdiri dari 6 modul fundamental—mulai dari cara kerja software,
            dasar web, data dan API, database dan keamanan, alat developer,
            hingga bekerja efektif bersama AI.
          </p>
        </div>
      </section>
    </div>
  );
}

