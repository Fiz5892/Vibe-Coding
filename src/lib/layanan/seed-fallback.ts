import type { CourseLevel, CourseStatus } from "@/types/database";
import type { ModuleWithLessons } from "./kursus-utils";

export interface FallbackLessonDetail {
  id: string;
  module_id: string;
  slug: string;
  judul: string;
  konten_md: string;
  urutan: number;
  estimasi_menit: number;
  pratinjau: boolean;
}

export interface FallbackCourseDetail {
  id: string;
  slug: string;
  judul: string;
  deskripsi: string;
  level: CourseLevel;
  estimasi_jam: number;
  apa_dipelajari: string;
  prasyarat: string;
  status: CourseStatus;
  modul_berurutan: boolean;
  modules: ModuleWithLessons<FallbackLessonDetail>[];
}

export const FALLBACK_COURSES: FallbackCourseDetail[] = [
  {
    id: "00000000-0000-4000-8000-000000000101",
    slug: "dasar-vibe-coding",
    judul: "Dasar Vibe Coding",
    deskripsi:
      "Pahami konsep fundamental software—client, server, web, API, database, Git, dan cara kerja AI—agar lancar membangun aplikasi bersama AI.",
    level: "Pemula",
    estimasi_jam: 12,
    apa_dipelajari:
      "Memahami arsitektur aplikasi web modern;Membaca struktur kode yang dihasilkan AI;Mengelola API, database, dan autentikasi aman;Menulis prompt teknis yang terstruktur untuk AI",
    prasyarat:
      "Mampu mengoperasikan komputer dan browser. Tidak perlu pengalaman coding sebelumnya.",
    status: "terbit",
    modul_berurutan: true,
    modules: [
      {
        id: "00000000-0000-4000-8000-000000000201",
        course_id: "00000000-0000-4000-8000-000000000101",
        judul: "1. Cara kerja software",
        urutan: 1,
        quiz_id: null,
        quiz_judul: null,
        lessons: [
          {
            id: "00000000-0000-4000-8000-000000000301",
            module_id: "00000000-0000-4000-8000-000000000201",
            slug: "apa-itu-software-dan-aplikasi",
            judul: "Apa itu software dan aplikasi",
            urutan: 1,
            estimasi_menit: 6,
            pratinjau: true,
            konten_md: `## Tujuan Belajar

Setelah membaca materi ini, Anda memahami perbedaan **software**, **aplikasi**, dan bagaimana instruksi kode dijalankan oleh komputer.

## Penjelasan Singkat

Software adalah kumpulan instruksi yang memberi tahu komputer langkah apa yang harus dilakukan. Saat Anda meminta AI membuat aplikasi, AI sebenarnya sedang menulis instruksi-instruksi tersebut dalam bahasa pemrograman.

## Analogi Nyata

Bayangkan sebuah **restoran**:
- **Resep masakan** adalah *kode program*.
- **Dapur dan koki** adalah *komputer/server* yang menjalankan resep.
- **Hidangan yang disajikan di meja** adalah *aplikasi* yang dipakai pengguna.

## Contoh Kode Sederhana

\`\`\`typescript
function sapaPelajar(nama: string): string {
  return \`Halo \${nama}, selamat datang di BelajarVibe!\`;
}

console.log(sapaPelajar("Budi"));
\`\`\`

## Ringkasan

- Software = instruksi tertulis untuk komputer.
- Anda tidak perlu menghafal seluruh syntax; cukup pahami alur input, proses, dan output.

> **Contoh Prompt untuk AI:**
> "Jelaskan fungsi berikut baris demi baris dengan bahasa sederhana untuk pemula, lalu tunjukkan apa input dan output-nya."`,
          },
          {
            id: "00000000-0000-4000-8000-000000000302",
            module_id: "00000000-0000-4000-8000-000000000201",
            slug: "client-dan-server",
            judul: "Client dan server",
            urutan: 2,
            estimasi_menit: 7,
            pratinjau: false,
            konten_md: `## Tujuan Belajar

Memahami pembagian tugas antara **client** (perangkat pengguna) dan **server** (komputer pengelola data dan keamanan).

## Penjelasan

- **Client**: berjalan di browser atau HP pengguna. Tugasnya menampilkan tombol, teks, dan mengirim permintaan.
- **Server**: berjalan di pusat data. Tugasnya memvalidasi input, menilai kuis, memeriksa hak akses, dan menyimpan data ke database.

| Aspek | Client | Server |
| --- | --- | --- |
| Lokasi berjalan | Browser pengguna | Cloud / server |
| Bisa dilihat pengguna? | Ya (Inspect Element) | Tidak |
| Cocok untuk kunci rahasia? | **Tidak boleh** | **Ya** |

## Ringkasan

Jangan pernah menaruh penilaian penting atau API key rahasia di sisi client.`,
          },
        ],
      },
      {
        id: "00000000-0000-4000-8000-000000000202",
        course_id: "00000000-0000-4000-8000-000000000101",
        judul: "2. Dasar web",
        urutan: 2,
        quiz_id: null,
        quiz_judul: null,
        lessons: [
          {
            id: "00000000-0000-4000-8000-000000000303",
            module_id: "00000000-0000-4000-8000-000000000202",
            slug: "html-css-javascript",
            judul: "HTML, CSS, dan JavaScript",
            urutan: 1,
            estimasi_menit: 8,
            pratinjau: false,
            konten_md: `## Tujuan Belajar

Mengenal tiga fondasi utama halaman web: **HTML** (struktur), **CSS** (tampilan), dan **JavaScript** (interaktivitas).`,
          },
        ],
      },
    ],
  },
  {
    id: "00000000-0000-4000-8000-000000000102",
    slug: "draf-internal",
    judul: "Kursus Draf Internal",
    deskripsi: "Kursus ini berstatus draf dan tidak boleh tampil di katalog.",
    level: "Menengah",
    estimasi_jam: 6,
    apa_dipelajari: "Pengujian status draf",
    prasyarat: "-",
    status: "draf",
    modul_berurutan: true,
    modules: [],
  },
];

