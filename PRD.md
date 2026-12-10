# PRD: Platform Belajar Modul Vibe Coding

Versi 1.0 · 10 Desember 2026 · Dokumen ini ditulis agar bisa dibaca dan dieksekusi langsung oleh agen AI di Antigravity.

## 1. Ringkasan

**Nama kerja produk:** BelajarVibe.

**Apa ini:** Platform belajar online berbasis modul, dengan alur seperti kursus di Dicoding: kursus berisi modul, modul berisi materi, ada kuis di akhir modul, ada proyek akhir yang dinilai, dan ada sertifikat setelah lulus. Isinya fokus pada konsep dasar software untuk orang yang ingin membangun aplikasi bersama AI (vibe coding), bukan hafalan syntax.

**Masalah yang diselesaikan:** Pemula yang memakai AI untuk membuat aplikasi sering tidak paham istilah dan konsep dasar, sehingga sulit memberi instruksi yang jelas, sulit membaca hasil AI, dan sulit memperbaiki bug.

**Pengguna utama:** pemula IT berbahasa Indonesia yang belum mendalam di fundamental.

**Hasil akhir MVP:** situs yang sudah tayang dengan satu kursus lengkap (Dasar Vibe Coding), pendaftaran dan login, halaman belajar dengan progres, kuis, pengiriman proyek akhir, penilaian oleh admin, dan sertifikat yang bisa diverifikasi publik.

## 2. Tujuan dan non-tujuan

### Tujuan

- Pengguna bisa mendaftar, mendaftar kursus, belajar per materi, mengerjakan kuis, dan melihat progres tanpa bantuan.
- Konten ditulis dalam Markdown dengan blok kode, sehingga mudah ditulis dan dirawat.
- Admin bisa membuat dan mengubah kursus, modul, materi, dan soal kuis lewat dasbor, tanpa menyentuh kode.
- Aman sejak awal: hak akses per peran dan data pengguna terlindungi di level database.
- Mudah dibangun bertahap oleh agen AI, setiap fase bisa dijalankan dan diuji sendiri.

### Bukan tujuan versi 1

- Pembayaran dan langganan.
- Video yang diunggah sendiri (cukup tautan YouTube atau embed).
- Forum diskusi, chat real-time, dan notifikasi push.
- Aplikasi mobile native (cukup web responsif).
- Banyak bahasa (hanya Bahasa Indonesia).
- Editor kode yang menjalankan kode di browser.

## 3. Persona

| Persona | Deskripsi | Kebutuhan utama |
| --- | --- | --- |
| Pelajar (utama) | Pemula IT, belum bekerja, ingin skill yang dicari pasar, belajar di sela waktu | Materi runtut, bahasa sederhana, progres terlihat, bukti belajar (sertifikat dan proyek) |
| Admin atau Mentor | Pemilik platform yang membuat konten dan menilai proyek | Menulis materi cepat, mengelola soal, meninjau proyek, melihat statistik dasar |
| Pengunjung | Belum login | Melihat katalog dan silabus, memeriksa keaslian sertifikat |

## 4. Ruang lingkup MVP

| Fitur | Masuk MVP | Fase |
| --- | --- | --- |
| Daftar, masuk, keluar, reset password | Ya | 1 |
| Katalog dan halaman detail kursus (silabus) | Ya | 2 |
| Daftar kursus (enroll) | Ya | 2 |
| Halaman belajar: sidebar silabus, materi Markdown, sebelumnya dan berikutnya | Ya | 2 |
| Tandai materi selesai dan progres kursus | Ya | 3 |
| Kuis akhir modul dengan nilai lulus | Ya | 3 |
| Dasbor pelajar (kursus saya, lanjutkan belajar) | Ya | 3 |
| Proyek akhir (kirim tautan repo dan demo) | Ya | 4 |
| Penilaian proyek oleh admin dengan ulasan | Ya | 4 |
| Sertifikat dengan kode unik dan halaman verifikasi | Ya | 4 |
| Dasbor admin: CRUD kursus, modul, materi, soal | Ya | 5 |
| Pencarian kursus, mode gelap | Ya (ringan) | 6 |
| Unduh sertifikat PDF | Nanti | Pasca-MVP |
| Lencana dan streak harian | Nanti | Pasca-MVP |

## 5. Kebutuhan fungsional

Setiap kebutuhan punya kriteria penerimaan (KP). Fitur dianggap selesai bila semua KP terpenuhi.

### F-01 Autentikasi

- Pengguna daftar dengan nama, email, dan password minimal 8 karakter.
- Pengguna masuk dengan email dan password, serta bisa keluar.
- Pengguna bisa meminta reset password lewat email.
- Peran: `pelajar` (default) dan `admin`. Peran hanya bisa diubah oleh admin atau langsung di database.

**KP:** (1) Email yang sudah terdaftar menampilkan pesan yang jelas. (2) Halaman yang butuh login mengarahkan ke halaman masuk, lalu kembali ke halaman semula setelah masuk. (3) Password tidak pernah tersimpan atau tercatat di log dalam bentuk teks asli. (4) Pelajar tidak bisa membuka halaman `/admin`.

### F-02 Katalog dan detail kursus

- Katalog menampilkan kursus berstatus `terbit`: judul, deskripsi singkat, level (Pemula, Menengah), estimasi jam, jumlah modul.
- Halaman detail menampilkan deskripsi, apa yang dipelajari, silabus (modul dan daftar materi), prasyarat, dan tombol Daftar.
- Pengunjung yang belum login boleh melihat silabus tetapi tidak isi materi (kecuali materi bertanda `pratinjau`).

**KP:** (1) Kursus berstatus `draf` tidak tampil di katalog dan tidak bisa dibuka lewat URL oleh pelajar. (2) Tombol berubah menjadi Lanjutkan belajar bila pengguna sudah terdaftar.

### F-03 Halaman belajar

- Tata letak dua kolom: sidebar silabus (bisa dilipat di HP) dan area materi.
- Materi dirender dari Markdown: judul, paragraf, daftar, tabel, gambar, tautan, dan blok kode dengan penyorotan syntax serta tombol salin.
- Tombol Sebelumnya dan Berikutnya mengikuti urutan modul dan materi.
- Tombol Tandai selesai menyimpan progres dan otomatis menuju materi berikutnya.
- Sidebar menandai materi yang sudah selesai dan materi yang sedang dibuka.

**KP:** (1) Hanya pengguna terdaftar yang dapat membuka materi. (2) Markdown tidak dapat menjalankan skrip (cegah XSS). (3) Tampilan nyaman di layar 360px. (4) URL materi bisa dibagikan dan tetap membuka materi yang sama.

### F-04 Progres

- Progres kursus = materi selesai dibagi total materi, dalam persen.
- Dasbor menampilkan kursus yang diikuti dengan bar progres dan tombol Lanjutkan (menuju materi terakhir yang belum selesai).

**KP:** Progres tidak berubah bila tombol Tandai selesai ditekan dua kali pada materi yang sama.

### F-05 Kuis akhir modul

- Soal pilihan ganda, satu jawaban benar, pilihan diacak. Setiap soal punya penjelasan jawaban.
- Nilai lulus default 70 persen, dapat diatur per kuis.
- Pelajar boleh mengulang tanpa batas. Riwayat percobaan tersimpan.
- Setelah selesai tampil skor, status lulus, dan pembahasan tiap soal.
- Modul berikutnya terbuka bila kuis modul sebelumnya lulus (opsi per kursus, default aktif).

**KP:** (1) Kunci jawaban tidak pernah dikirim ke browser sebelum kuis dikirim. (2) Penilaian dilakukan di server. (3) Skor tercatat di `quiz_attempts`.

### F-06 Proyek akhir

- Setelah semua modul dan kuis lulus, pelajar bisa mengirim proyek: tautan repositori GitHub, tautan demo, dan catatan.
- Admin meninjau dan memberi status `diterima` atau `perlu_revisi`, lengkap dengan ulasan tertulis.
- Pelajar yang diminta revisi bisa mengirim ulang. Riwayat pengiriman tersimpan.

**KP:** (1) Tautan harus berformat URL valid. (2) Pelajar hanya bisa melihat pengirimannya sendiri. (3) Pelajar melihat ulasan admin di halaman proyek.

### F-07 Sertifikat

- Terbit otomatis saat proyek berstatus `diterima`.
- Memiliki kode unik acak (misal 12 karakter) dan halaman publik `/sertifikat/[kode]` yang menampilkan nama, kursus, dan tanggal terbit.

**KP:** (1) Kode tidak bisa ditebak berurutan. (2) Satu pelajar hanya mendapat satu sertifikat per kursus. (3) Halaman verifikasi tidak menampilkan email atau data pribadi lain.

### F-08 Dasbor admin

- CRUD kursus, modul, materi, kuis, dan soal. Urutan modul dan materi bisa diubah (tombol naik dan turun sudah cukup untuk MVP).
- Editor materi memakai Markdown dengan pratinjau berdampingan.
- Status kursus: `draf` atau `terbit`.
- Antrean penilaian proyek.
- Ringkasan: jumlah pengguna, pendaftar per kursus, persentase kelulusan.

**KP:** (1) Hanya admin yang dapat mengakses rute dan API admin, divalidasi di server dan database. (2) Menghapus kursus meminta konfirmasi dan tidak menghapus sertifikat yang sudah terbit.

## 6. Struktur konten

```
Kursus
 └─ Modul (berurutan)
     ├─ Materi (berurutan, Markdown)
     └─ Kuis akhir modul (opsional)
Kursus punya satu Proyek akhir dan satu Sertifikat.
```

Pedoman menulis materi: satu materi membahas satu konsep, 5 sampai 10 menit baca. Mulai dengan tujuan belajar, lalu penjelasan, analogi, contoh kode, dan ringkasan. Sertakan satu contoh prompt untuk AI di akhir materi bila relevan.

### Silabus kursus awal: Dasar Vibe Coding (Pemula, ±12 jam)

| Modul | Materi |
| --- | --- |
| 1. Cara kerja software | Apa itu software dan aplikasi; client dan server; frontend dan backend; database; apa yang terjadi saat Anda membuka sebuah situs |
| 2. Dasar web | HTML, CSS, JavaScript; layout dan responsive; komponen; cara membaca struktur proyek web |
| 3. Data dan API | Apa itu API; JSON; fetch data di frontend (loading, sukses, error); mengirim data (POST); REST dan status code; CRUD |
| 4. Database dan keamanan | Tabel dan relasi; query SQL dasar; autentikasi dan otorisasi; hash password dan token; environment variable dan rahasia |
| 5. Alat developer | Terminal; package manager; Git dan GitHub (commit, branch, merge); cara membaca error |
| 6. Bekerja dengan AI | Menulis prompt yang jelas; memberi konteks; menulis spesifikasi singkat; memecah tugas; review hasil AI; debugging dengan AI; mengenali halusinasi; kapan tidak mempercayai AI |
| Proyek akhir | Aplikasi daftar tugas dengan login dan CRUD, dibuat bersama AI dan dikirim sebagai repo dan demo |

Setiap modul diakhiri kuis 8 sampai 10 soal. Konten awal disiapkan lewat berkas seed (lihat Fase 6).

## 7. Alur pengguna utama

1. Pengunjung membuka katalog, membaca silabus, lalu menekan Daftar.
2. Diarahkan ke pendaftaran akun, lalu kembali ke kursus dan otomatis terdaftar.
3. Masuk ke halaman belajar materi pertama, membaca, menekan Tandai selesai.
4. Menyelesaikan seluruh materi modul, mengerjakan kuis, lulus, modul berikutnya terbuka.
5. Setelah semua modul lulus, membuka halaman proyek dan mengirim tautan.
6. Admin menilai. Bila diterima, sertifikat terbit dan tampil di dasbor pelajar.

## 8. Tech stack dan arsitektur

| Lapisan | Pilihan | Alasan |
| --- | --- | --- |
| Framework | Next.js (App Router) + TypeScript | Satu proyek untuk frontend dan backend, SEO baik, sangat dikuasai agen AI |
| Gaya | Tailwind CSS + komponen shadcn/ui | Cepat, konsisten, mudah diubah agen |
| Database dan Auth | Supabase (PostgreSQL, Auth, Row Level Security) | Login, database, dan hak akses siap pakai, jadi tidak menulis sistem login sendiri |
| Markdown | react-markdown + remark-gfm + rehype-highlight + rehype-sanitize | Render aman dengan penyorotan kode |
| Validasi | Zod | Validasi input di server |
| Pengujian | Vitest (unit), Playwright (alur utama) | Agen bisa memverifikasi hasil kerjanya |
| Hosting | Vercel + proyek Supabase | Deploy mudah dari GitHub |

Prinsip arsitektur: logika penting (penilaian kuis, penerbitan sertifikat, pembuatan progres) dijalankan di server, bukan di browser. Browser hanya menampilkan dan mengirim permintaan. Akses data dibatasi oleh Row Level Security, bukan hanya oleh kode aplikasi.

### Struktur folder

```
/src
  /app
    /(publik)        beranda, kursus, sertifikat/[kode]
    /(auth)          masuk, daftar, reset-password
    /(pelajar)       dasbor, belajar/[kursus]/[materi], kuis/[id], proyek/[kursus]
    /admin           kursus, modul, materi, kuis, proyek, ringkasan
    /api             hanya jika perlu (webhook); utamakan server actions
  /components        ui/, markdown/, belajar/, admin/
  /lib
    /supabase        client.ts, server.ts, middleware.ts
    /validasi        skema zod
    /layanan         kursus.ts, progres.ts, kuis.ts, proyek.ts, sertifikat.ts
  /types             tipe hasil generate dari skema database
/supabase
  /migrations        berkas SQL berurutan
  seed.sql           konten awal
/tests               unit dan e2e
PRD.md               dokumen ini
AGENTS.md            aturan kerja agen (lihat bagian 14)
```

## 9. Model data

Semua tabel memakai `id uuid` sebagai kunci utama dan `created_at timestamptz` default sekarang, kecuali dinyatakan lain.

| Tabel | Kolom penting | Catatan |
| --- | --- | --- |
| profiles | id (sama dengan auth.users.id), nama, role (`pelajar` atau `admin`) | Dibuat otomatis lewat trigger saat pendaftaran |
| courses | slug (unik), judul, deskripsi, level, estimasi\_jam, apa\_dipelajari (teks), prasyarat (teks), status (`draf` atau `terbit`), modul\_berurutan (boolean) |  |
| modules | course\_id, judul, urutan (int) | Unik (course\_id, urutan) |
| lessons | module\_id, slug, judul, konten\_md, urutan, estimasi\_menit, pratinjau (boolean) | Unik (module\_id, slug) |
| quizzes | module\_id (unik), judul, nilai\_lulus (default 70) |  |
| questions | quiz\_id, teks, pilihan (jsonb array teks), jawaban\_benar (int indeks), penjelasan, urutan | Kolom jawaban\_benar tidak boleh bisa dibaca pelajar |
| enrollments | user\_id, course\_id | Unik (user\_id, course\_id) |
| lesson\_progress | user\_id, lesson\_id, selesai\_at | Unik (user\_id, lesson\_id) |
| quiz\_attempts | user\_id, quiz\_id, skor (int 0 sampai 100), lulus (boolean), jawaban (jsonb) |  |
| submissions | user\_id, course\_id, tautan\_repo, tautan\_demo, catatan, status (`menunggu`, `diterima`, `perlu_revisi`), ulasan, reviewer\_id | Boleh banyak per pelajar (riwayat revisi) |
| certificates | user\_id, course\_id, kode (unik acak), terbit\_at | Unik (user\_id, course\_id) |

Indeks yang wajib: `enrollments(user_id)`, `lesson_progress(user_id)`, `lessons(module_id, urutan)`, `modules(course_id, urutan)`, `certificates(kode)`.

### Aturan Row Level Security

| Tabel | Pelajar | Admin | Publik |
| --- | --- | --- | --- |
| courses, modules | Baca bila kursus `terbit` | Semua | Baca silabus kursus `terbit` |
| lessons | Baca bila terdaftar, atau materi `pratinjau` | Semua | Hanya materi `pratinjau` |
| questions | Tidak ada akses langsung. Soal diambil lewat fungsi server tanpa kunci jawaban | Semua | Tidak |
| enrollments, lesson\_progress, quiz\_attempts, submissions | Baca dan tulis milik sendiri | Baca semua | Tidak |
| certificates | Baca milik sendiri | Semua | Baca lewat fungsi verifikasi yang hanya mengembalikan nama, kursus, tanggal |
| profiles | Baca dan ubah nama sendiri (bukan role) | Semua | Tidak |

## 10. Halaman dan rute

| Rute | Akses | Isi |
| --- | --- | --- |
| `/` | Publik | Penjelasan singkat, kursus unggulan, tombol mulai |
| `/kursus` | Publik | Katalog, pencarian, filter level |
| `/kursus/[slug]` | Publik | Detail dan silabus, tombol Daftar atau Lanjutkan |
| `/masuk`, `/daftar`, `/reset-password` | Publik | Form autentikasi |
| `/dasbor` | Login | Kursus saya, progres, sertifikat |
| `/belajar/[kursus]/[materi]` | Terdaftar | Halaman belajar |
| `/kuis/[id]` | Terdaftar | Kerjakan dan hasil kuis |
| `/proyek/[kursus]` | Terdaftar | Kirim proyek, lihat status dan ulasan |
| `/sertifikat/[kode]` | Publik | Verifikasi sertifikat |
| `/admin/*` | Admin | Kelola konten, nilai proyek, ringkasan |

## 11. Desain UI dan UX

- Gaya: bersih, fokus membaca. Lebar teks materi maksimum sekitar 72 karakter per baris, ukuran dasar 16px, tinggi baris 1.7.
- Warna: satu warna aksen (biru) untuk tindakan utama, hijau khusus untuk status selesai, dan mendukung mode gelap.
- Huruf: satu keluarga sans-serif untuk teks, monospace untuk kode.
- Blok kode: latar gelap, tombol Salin, penyorotan syntax.
- Komponen penting: kartu kursus, bar progres, sidebar silabus, pemilih jawaban kuis, banner hasil kuis, status proyek (lencana warna).
- Keadaan wajib dirancang: memuat, kosong (misal belum ada kursus), error (dengan petunjuk perbaikan), dan sukses.
- Aksesibilitas: kontras sesuai WCAG AA, fokus keyboard terlihat, semua tombol dapat dijangkau lewat keyboard, gambar punya teks alternatif.
- Teks antarmuka berbahasa Indonesia, kalimat aktif dan jelas, misalnya tombol “Tandai selesai” dan bukan “Submit”.

## 12. Kebutuhan non-fungsional

- Performa: halaman materi tampil dalam kurang dari 2 detik pada koneksi 4G. Gunakan server components dan hindari mengirim JavaScript berlebih.
- Keamanan: validasi semua input dengan Zod di server; sanitasi Markdown; rahasia hanya di environment variable; kunci service role tidak pernah sampai ke browser; pembatasan percobaan masuk memakai fitur bawaan Supabase.
- Privasi: hanya menyimpan nama dan email. Halaman verifikasi sertifikat hanya menampilkan nama.
- Keandalan: migrasi database berurutan dan bisa diulang; seed tidak boleh menimpa konten yang sudah diubah admin.
- Kemudahan dirawat: TypeScript ketat (`strict`), tipe database di-generate, fungsi layanan kecil dan bernama jelas.
- Kompatibilitas: dua versi terbaru Chrome, Safari, Firefox, dan Edge; layar mulai 360px.

## 13. Rencana eksekusi di Antigravity

Petunjuk umum: simpan dokumen ini sebagai `PRD.md` di akar repositori dan buat `AGENTS.md` dari bagian 14. Beri tugas ke agen satu fase pada satu waktu. Untuk setiap fase, minta agen membuat rencana implementasi dan daftar tugas lebih dulu, tinjau rencana itu, baru izinkan menulis kode. Setelah fase selesai, jalankan aplikasi sendiri, coba semua alur, lalu commit sebelum lanjut.

Setiap fase punya Definition of Done (DoD). Jangan pindah fase sebelum DoD terpenuhi.

### Fase 0: Fondasi proyek

**Prompt:** “Baca PRD.md dan AGENTS.md. Buat rencana, lalu inisialisasi proyek Next.js (App Router, TypeScript strict, Tailwind) dengan struktur folder pada bagian 8. Pasang shadcn/ui, Zod, dan Vitest. Buat halaman beranda sederhana dan layout dasar. Jangan mengerjakan fitur lain.”

**DoD:** `npm run dev`, `npm run build`, `npm run lint`, dan `npm test` semuanya berjalan tanpa error; repo sudah di Git dengan commit awal; `.env.example` ada dan `.env` masuk `.gitignore`.

### Fase 1: Database dan autentikasi

**Prompt:** “Buat migrasi SQL di /supabase/migrations untuk seluruh tabel pada bagian 9 beserta indeks, trigger pembuatan profil, dan kebijakan Row Level Security sesuai tabel aturan. Hubungkan Supabase Auth: halaman daftar, masuk, keluar, reset password, dan middleware yang melindungi rute. Generate tipe TypeScript dari skema.”

**DoD:** F-01 terpenuhi; tes memastikan pelajar tidak bisa membaca data pelajar lain dan tidak bisa membuka `/admin`; migrasi bisa dijalankan dari database kosong.

### Fase 2: Katalog dan halaman belajar

**Prompt:** “Implementasikan F-02 dan F-03: katalog, detail kursus, pendaftaran (enroll), serta halaman belajar dengan sidebar silabus, render Markdown aman dengan penyorotan kode dan tombol salin, dan navigasi sebelumnya atau berikutnya. Gunakan data seed sementara.”

**DoD:** semua KP F-02 dan F-03 terpenuhi; tampilan baik di 360px dan desktop; materi tidak bisa dibuka oleh pengguna yang belum terdaftar.

### Fase 3: Progres, kuis, dasbor

**Prompt:** “Implementasikan F-04 dan F-05 serta dasbor pelajar. Penilaian kuis harus di server dan kunci jawaban tidak boleh dikirim ke klien. Tambahkan pembukaan modul berikutnya setelah kuis lulus.”

**DoD:** KP F-04 dan F-05 terpenuhi; ada tes unit untuk perhitungan progres dan penilaian kuis (termasuk kasus semua salah, semua benar, tepat di batas lulus).

### Fase 4: Proyek dan sertifikat

**Prompt:** “Implementasikan F-06 dan F-07. Sertifikat terbit otomatis saat proyek diterima, dengan kode acak yang aman, dan halaman verifikasi publik yang hanya menampilkan nama, kursus, dan tanggal.”

**DoD:** KP F-06 dan F-07 terpenuhi; tes e2e: pelajar lulus semua modul, kirim proyek, admin menerima, sertifikat muncul dan terverifikasi.

### Fase 5: Dasbor admin

**Prompt:** “Implementasikan F-08: CRUD kursus, modul, materi (editor Markdown dengan pratinjau), kuis dan soal, pengubahan urutan, antrean penilaian proyek, dan halaman ringkasan.”

**DoD:** KP F-08 terpenuhi; admin dapat membuat satu kursus utuh dari nol tanpa menyentuh kode; semua rute admin ditolak untuk pelajar, baik dari UI maupun pemanggilan langsung.

### Fase 6: Konten awal dan poles

**Prompt:** “Buat seed.sql berisi kursus Dasar Vibe Coding sesuai silabus bagian 6: seluruh modul, kerangka materi (judul dan poin utama per materi), dan kuis 8 soal per modul. Tambahkan pencarian katalog, mode gelap, keadaan kosong dan error di semua halaman, serta metadata SEO dasar.”

**DoD:** seluruh daftar periksa bagian 15 terpenuhi; kerangka materi sudah bisa dibuka dan diisi lebih lengkap oleh Anda lewat dasbor admin.

### Fase 7: Rilis

**Prompt:** “Siapkan deploy ke Vercel dan Supabase production. Tulis README berisi cara menjalankan lokal, variabel environment, dan cara menjalankan migrasi. Periksa bahwa tidak ada rahasia di repo.”

**DoD:** situs tayang, alur utama sudah dicoba di production oleh Anda sendiri, dan ada cadangan database terjadwal (fitur backup Supabase).

## 14. Aturan kerja untuk agen (isi AGENTS.md)

```
1. Baca PRD.md sebelum bekerja. Kerjakan hanya fase yang diminta.
2. Buat rencana dan daftar tugas dulu. Tunggu persetujuan sebelum menulis kode.
3. Jangan menambah fitur di luar PRD. Bila ada ide, catat di bagian "Usulan" pada akhir jawaban.
4. Jangan pernah menulis rahasia (kunci API, password) di kode atau repo. Pakai environment variable.
5. Jangan menjalankan perintah yang menghapus data atau mengubah database production tanpa izin tertulis.
6. Semua penilaian, perhitungan penting, dan pemeriksaan hak akses berjalan di server.
7. Setiap input dari pengguna divalidasi dengan Zod di server.
8. Tulis tes untuk logika penting. Jalankan lint, tes, dan build sebelum menyatakan selesai.
9. Commit kecil dengan pesan jelas setiap satu bagian berhasil.
10. Di akhir tiap tugas, jelaskan: apa yang diubah, file apa saja, cara mengujinya, dan apa yang belum selesai.
11. Bila ada ketidakjelasan pada PRD, bertanya dulu, jangan menebak.
```

## 15. Daftar periksa penerimaan MVP

- Semua KP F-01 sampai F-08 terpenuhi.
- Pelajar A tidak dapat melihat progres, kuis, proyek, atau sertifikat pelajar B.
- Kunci jawaban kuis tidak muncul di tab Network browser sebelum kuis dikirim.
- Konten Markdown yang berisi tag skrip tidak menjalankan skrip.
- `npm run build`, lint, dan seluruh tes lulus.
- Tampilan diuji di HP 360px, tablet, dan desktop, termasuk mode gelap.
- Tidak ada rahasia di riwayat Git.
- Satu kursus lengkap dapat diselesaikan dari awal sampai sertifikat oleh akun uji.

## 16. Metrik keberhasilan

| Metrik | Target 3 bulan pertama |
| --- | --- |
| Pelajar yang mulai materi pertama setelah mendaftar | 70 persen |
| Pelajar yang menyelesaikan modul 1 | 40 persen |
| Pelajar yang menyelesaikan seluruh kursus | 15 persen |
| Skor kepuasan materi (survei singkat) | 4 dari 5 |

## 17. Risiko dan pertanyaan terbuka

| Risiko atau pertanyaan | Mitigasi atau keputusan yang dibutuhkan |
| --- | --- |
| Agen membuat kode yang tampak jalan tetapi tidak aman | Aturan RLS dan tes hak akses wajib di Fase 1; tinjau setiap fase sebelum lanjut |
| Cakupan melebar | Patuhi bagian 4 dan aturan 3 di AGENTS.md; fitur baru masuk daftar pasca-MVP |
| Konten materi menjadi pekerjaan terbesar | Mulai dari kerangka seed, isi satu modul penuh dulu, lalu uji ke 3 sampai 5 pembelajar |
| Biaya layanan | Paket gratis Vercel dan Supabase cukup untuk MVP; periksa batasnya sebelum rilis |
| Keputusan: apakah kursus gratis selamanya atau nanti berbayar | Menentukan apakah perlu menyiapkan struktur pembayaran setelah MVP |
| Keputusan: nama dan domain produk | “BelajarVibe” hanya nama kerja |
| Keputusan: siapa yang menilai proyek (Anda sendiri atau mentor lain) | Menentukan beban kerja admin dan kebutuhan peran `mentor` |

## 18. Pasca-MVP

Unduh sertifikat PDF, lencana dan streak belajar, forum tanya jawab per materi, kursus berbayar dan payment gateway, penilaian proyek otomatis oleh AI sebagai pra-tinjauan, jalur belajar (kumpulan kursus), dan aplikasi PWA agar bisa dipasang di HP.
