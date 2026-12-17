# BelajarVibecode

Platform belajar online berbasis modul berbahasa Indonesia untuk membantu pemula IT memahami konsep dasar software agar lebih lancar membangun aplikasi bersama AI (*vibe coding*) — tanpa hafalan syntax.

> **Status Proyek:** **Fase 0–6 selesai** dan **Fase 7 (Persiapan Rilis)** siap dijalankan pada proyek Supabase & Vercel produksi Anda. Mengacu pada [PRD.md](PRD.md) dan aturan pengerjaan di [AGENTS.md](AGENTS.md).

---

## Ringkasan Produk

Banyak pemula yang memakai AI untuk membuat aplikasi masih kesulitan menulis instruksi yang tepat, membaca hasil kode AI, dan memperbaiki bug karena belum memahami konsep fundamental.

**BelajarVibe** menyusun alur belajar terstruktur seperti kursus daring:
- **Kursus & Modul Berurutan:** Materi ditulis dalam Markdown dengan fokus satu konsep per materi (5–10 menit baca), analogi nyata, blok kode dengan tombol salin, dan contoh prompt AI.
- **Kuis Akhir Modul:** Soal pilihan ganda acak dengan penilaian di server (`jawaban_benar` tidak pernah dikirim ke browser sebelum pengumpulan), ambang nilai lulus, pembahasan, dan pembukaan modul berurutan.
- **Proyek Akhir & Penilaian:** Pengiriman tautan repositori dan demo aplikasi dengan validasi Zod untuk ditinjau admin/mentor.
- **Sertifikat Terverifikasi:** Terbit otomatis saat proyek diterima, dilengkapi kode unik 12 karakter acak dan halaman verifikasi publik (`/sertifikat/[kode]`) yang hanya menampilkan nama, kursus, dan tanggal terbit.
- **Dasbor Admin:** CRUD kursus, modul, materi (editor Markdown dengan pratinjau berdampingan), kuis, soal, pengubahan urutan, antrean penilaian proyek, dan ringkasan statistik.

---

## Tech Stack

| Lapisan | Teknologi |
| --- | --- |
| Framework | Next.js 16 (App Router) + TypeScript (`strict`) |
| UI & Styling | Tailwind CSS v4 + `shadcn/ui` + mode gelap |
| Markdown | `react-markdown` + `remark-gfm` + `rehype-highlight` + `rehype-sanitize` |
| Database & Auth | Supabase (PostgreSQL, Auth, Row Level Security) |
| Validasi | Zod |
| Pengujian | Vitest (unit & keamanan) + Playwright (E2E) |
| Hosting | Vercel + Supabase |

---

## Prasyarat

- **Node.js** (`v20.9+` atau `v24.x`)
- **npm** (`v10.x` atau lebih baru)
- **Git**
- Akun & proyek **Supabase** + akun **Vercel** untuk rilis produksi

---

## Menjalankan Secara Lokal

1. **Pasang dependensi:**

   ```bash
   npm install
   ```

2. **Siapkan environment variable:**

   Salin berkas contoh `.env.example` menjadi `.env.local` (atau `.env`):

   ```bash
   cp .env.example .env.local
   ```

   *(Di PowerShell Windows: `Copy-Item .env.example .env.local`)*

   Isi nilai variabel dari **Project Settings → API** di dashboard Supabase Anda. Jangan pernah menyimpan kunci rahasia di repositori Git.

3. **Jalankan migrasi & seed database di Supabase:**

   Lihat bagian [Menjalankan Migrasi & Seed Database](#menjalankan-migrasi--seed-database) di bawah.

4. **Jalankan server pengembangan:**

   ```bash
   npm run dev
   ```

   Buka [http://localhost:3000](http://localhost:3000) di browser.

---

## Variabel Environment

Lihat templat lengkap pada [.env.example](.env.example):

| Variabel | Sifat | Keterangan |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Publik | URL proyek Supabase Anda |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Publik | Anon/public key Supabase untuk klien |
| `SUPABASE_SERVICE_ROLE_KEY` | **Rahasia (Server only)** | Service role key Supabase; hanya dipakai di server untuk menilai kuis, menerbitkan sertifikat, dan operasi admin |
| `NEXT_PUBLIC_SITE_URL` | Publik (opsional) | URL domain produksi untuk `sitemap.xml` (misal `https://belajarvibe.vercel.app`) |

---

## Menjalankan Migrasi & Seed Database

### Lewat Supabase Dashboard (SQL Editor)

Jalankan berkas SQL berikut secara berurutan di **SQL Editor** proyek Supabase Anda:

1. `supabase/migrations/0001_initial_schema.sql` — membuat seluruh 11 tabel, indeks wajib, dan trigger pembuatan profil otomatis.
2. `supabase/migrations/0002_rls_and_functions.sql` — mengaktifkan Row Level Security (RLS), hak akses tabel (`GRANT`), fungsi `is_admin()`, `get_quiz_questions()`, dan `verify_certificate()`.
3. `supabase/migrations/0003_fix_modules_unique_constraint.sql` — memastikan constraint unik `modules` mendukung klausa `ON CONFLICT` (wajib dijalankan jika Anda sudah menjalankan versi awal `0001_initial_schema.sql`).
4. `supabase/migrations/0004_grant_table_privileges.sql` — memberikan hak akses SQL (`GRANT`) kepada role `anon`, `authenticated`, dan `service_role` pada proyek Supabase baru.
5. `supabase/migrations/0005_fix_lessons_rls_and_syllabus.sql` — memperbaiki policy `lessons` untuk pengunjung publik (`is_enrolled_in_module`) dan menambahkan fungsi silabus aman `get_course_syllabus`.
6. `supabase/seed.sql` — mengisi kursus awal **Dasar Vibe Coding** (6 modul, 32 materi, 6 kuis dengan 48 soal). Aman dijalankan ulang karena memakai `ON CONFLICT DO NOTHING`.

### Lewat Supabase CLI (Opsional)

```bash
supabase link --project-ref <project-ref-anda>
supabase db push
psql "$DATABASE_URL" -f supabase/seed.sql
```

### Menetapkan Akun Admin Pertama

1. Daftarkan akun melalui halaman `/daftar` di aplikasi.
2. Di **Supabase SQL Editor**, jalankan query berikut (ganti email sesuai akun Anda):

   ```sql
   UPDATE public.profiles
   SET role = 'admin'
   WHERE id = (
     SELECT id FROM auth.users WHERE email = 'email-admin@contoh.com'
   );
   ```

3. Pastikan di **Supabase Auth → URL Configuration**, Anda menambahkan URL lokal (`http://localhost:3000/auth/callback`) dan URL produksi (`https://<domain-anda>/auth/callback`) ke daftar **Redirect URLs**.

---

## Perintah yang Tersedia

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Menjalankan server pengembangan Next.js (`next dev`) |
| `npm run build` | Membangun aplikasi produksi dan memeriksa TypeScript (`next build`) |
| `npm run start` | Menjalankan server produksi dari hasil build (`next start`) |
| `npm run lint` | Menjalankan pemeriksaan ESLint (`eslint`) |
| `npm test` | Menjalankan seluruh unit test dengan Vitest (`vitest run`) |
| `npm run test:watch` | Menjalankan Vitest dalam mode *watch* (`vitest`) |
| `npm run test:e2e` | Menjalankan pengujian E2E Playwright (`npx playwright install` diperlukan sebelum kali pertama) |

---

## Deploy ke Vercel & Keamanan Produksi

1. Hubungkan repositori GitHub ini ke proyek baru di **Vercel**.
2. Tambahkan seluruh variabel environment (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, dan `NEXT_PUBLIC_SITE_URL`) di **Vercel Project Settings → Environment Variables**.
3. Pastikan build command memakai `npm run build` (default Next.js).
4. Setelah situs tayang:
   - Uji alur lengkap dari pendaftaran akun pelajar, enroll kursus, menyelesaikan materi & kuis, mengirim proyek akhir, menyetujui proyek lewat `/admin`, hingga verifikasi sertifikat di `/sertifikat/[kode]`.
   - Aktifkan **Scheduled Backups** / **Point-in-Time Recovery** di dashboard Supabase untuk cadangan database terjadwal.

---

## Struktur Proyek

```text
.
├── src/
│   ├── app/
│   │   ├── (publik)/        # Beranda, katalog kursus, detail kursus, verifikasi sertifikat
│   │   ├── (auth)/          # Masuk, daftar, reset password + server actions
│   │   ├── (pelajar)/       # Dasbor pelajar, halaman belajar, kuis, proyek akhir
│   │   ├── admin/           # Dasbor admin (ringkasan, CRUD konten, nilai proyek)
│   │   └── auth/callback/   # Callback konfirmasi email & reset password Supabase
│   ├── components/
│   │   ├── ui/              # Komponen dasar shadcn/ui
│   │   ├── markdown/        # Render Markdown aman (anti-XSS) + blok kode & tombol salin
│   │   ├── belajar/         # Shell belajar, kuis runner, formulir proyek
│   │   └── admin/           # Editor Markdown berdampingan, konfirmasi hapus, form admin
│   ├── lib/
│   │   ├── supabase/        # Klien Supabase (browser, server, admin) & middleware
│   │   ├── validasi/        # Skema validasi Zod
│   │   └── layanan/         # Logika bisnis server (kursus, progres, kuis, proyek, sertifikat, admin)
│   ├── proxy.ts             # Proteksi rute Next.js 16 Proxy
│   └── types/               # Tipe TypeScript database
├── supabase/
│   ├── migrations/          # Migrasi SQL skema & RLS berurutan
│   └── seed.sql             # Konten awal Dasar Vibe Coding (idempoten)
├── tests/                   # Unit tests (Vitest) & E2E tests (Playwright)
├── .env.example             # Templat variabel environment
├── PRD.md                   # Product Requirements Document lengkap
└── AGENTS.md                # Aturan kerja agen AI
```

---

## Roadmap Pengerjaan

| Fase | Fokus | Status |
| --- | --- | --- |
| **Fase 0** | Fondasi proyek Next.js, struktur folder, `shadcn/ui`, Zod, Vitest | Selesai |
| **Fase 1** | Skema database Supabase, RLS, Auth, dan proteksi rute | Selesai |
| **Fase 2** | Katalog, detail kursus, pendaftaran, dan halaman belajar Markdown | Selesai |
| **Fase 3** | Pelacakan progres, kuis akhir modul (penilaian server), dan dasbor | Selesai |
| **Fase 4** | Pengiriman & penilaian proyek akhir serta penerbitan sertifikat | Selesai |
| **Fase 5** | Dasbor admin (CRUD konten, urutan, antrean penilaian, ringkasan) | Selesai |
| **Fase 6** | Seed kursus *Dasar Vibe Coding*, pencarian, mode gelap, dan poles UI | Selesai |
| **Fase 7** | Pengujian, audit rahasia, dan dokumentasi rilis Vercel + Supabase | Siap Rilis |
