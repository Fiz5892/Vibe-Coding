-- Fase 6: Seed awal kursus Dasar Vibe Coding (idempoten, aman dijalankan berulang)
-- Menggunakan ON CONFLICT DO NOTHING agar tidak menimpa konten yang sudah diubah admin.

INSERT INTO public.courses (id, slug, judul, deskripsi, level, estimasi_jam, apa_dipelajari, prasyarat, status, modul_berurutan)
VALUES (
  '11111111-1111-4111-8111-000000000001',
  'dasar-vibe-coding',
  'Dasar Vibe Coding',
  'Pelajari konsep dasar software—cara kerja aplikasi, web, API, database, alat developer, dan kolaborasi efektif bersama AI—agar Anda percaya diri membangun aplikasi nyata tanpa hafalan syntax.',
  'Pemula',
  12,
  'Memahami arsitektur client-server, frontend-backend, dan database;Membaca struktur proyek web, HTML, CSS, JavaScript, dan komponen;Memahami API, JSON, status code, dan alur CRUD;Menjaga keamanan autentikasi, RLS, dan environment variable;Menggunakan terminal, npm, Git, dan teknik bekerja efektif bersama AI',
  'Mampu mengoperasikan komputer dan browser. Tidak memerlukan latar belakang pemrograman sebelumnya.',
  'terbit',
  true
) ON CONFLICT DO NOTHING;

-- Modul 1: 1. Cara kerja software
INSERT INTO public.modules (id, course_id, judul, urutan) VALUES ('22222222-2222-4222-8222-000000000001', '11111111-1111-4111-8111-000000000001', '1. Cara kerja software', 1) ON CONFLICT DO NOTHING;
INSERT INTO public.lessons (id, module_id, slug, judul, konten_md, urutan, estimasi_menit, pratinjau) VALUES ('33333333-3333-4333-8333-000100000001', '22222222-2222-4222-8222-000000000001', 'apa-itu-software-dan-aplikasi', 'Apa itu software dan aplikasi', $md$## Tujuan Belajar

Memahami apa itu software, kode sumber, dan bagaimana aplikasi menjalankan instruksi.

## Poin Utama

- Software adalah kumpulan instruksi langkah demi langkah untuk komputer.
- Aplikasi adalah software yang dirancang untuk menyelesaikan kebutuhan pengguna tertentu.
- AI menulis kode sumber, sedangkan komputer menerjemahkan dan menjalankannya.

## Analogi Sederhana

Kode program seperti resep masakan, sedangkan komputer adalah koki yang mengikuti setiap langkah secara persis.

## Contoh Praktis

```typescript
function sapa(nama: string) {
  return `Halo, ${nama}!`;
}
console.log(sapa("Pelajar"));
```

## Ringkasan

Anda telah mempelajari kerangka dasar **Apa itu software dan aplikasi**. Gunakan konsep ini saat berdiskusi atau memeriksa hasil kode dari AI.

> **Contoh Prompt untuk AI:** "Jelaskan alur input, proses, dan output dari fungsi ini dengan bahasa pemula."$md$, 1, 6, true) ON CONFLICT DO NOTHING;
INSERT INTO public.lessons (id, module_id, slug, judul, konten_md, urutan, estimasi_menit, pratinjau) VALUES ('33333333-3333-4333-8333-000100000002', '22222222-2222-4222-8222-000000000001', 'client-dan-server', 'Client dan server', $md$## Tujuan Belajar

Membedakan peran perangkat pengguna (client) dan komputer pusat (server).

## Poin Utama

- Client berjalan di browser atau HP pengguna dan bertanggung jawab atas tampilan.
- Server berjalan di cloud dan bertugas menjaga keamanan, validasi, serta akses database.
- Kode di client bisa diinspeksi pengguna sehingga tidak boleh menyimpan rahasia atau penilaian.

## Analogi Sederhana

Client adalah meja kasir tempat pelanggan memesan; server adalah dapur dan brankas di belakang toko.

## Contoh Praktis

```text
Browser (Client) --[Request HTTPS]--> Server (Validasi & Logika) --> Database
```

## Ringkasan

Anda telah mempelajari kerangka dasar **Client dan server**. Gunakan konsep ini saat berdiskusi atau memeriksa hasil kode dari AI.

> **Contoh Prompt untuk AI:** "Pisahkan bagian fitur ini mana yang harus berjalan di client dan mana yang wajib di server."$md$, 2, 7, true) ON CONFLICT DO NOTHING;
INSERT INTO public.lessons (id, module_id, slug, judul, konten_md, urutan, estimasi_menit, pratinjau) VALUES ('33333333-3333-4333-8333-000100000003', '22222222-2222-4222-8222-000000000001', 'frontend-dan-backend', 'Frontend dan backend', $md$## Tujuan Belajar

Mengenal istilah frontend dan backend dalam pengembangan web modern.

## Poin Utama

- Frontend mengatur tampilan visual, tombol, formulir, dan interaksi di browser.
- Backend mengatur logika bisnis, autentikasi, pembayaran, dan penyimpanan data.
- Framework full-stack seperti Next.js memungkinkan keduanya berada dalam satu proyek.

## Analogi Sederhana

Frontend adalah desain interior dan etalase toko; backend adalah sistem gudang dan pembukuan.

## Contoh Praktis

```text
/src/components  -> Antarmuka (Frontend)
/src/lib/layanan -> Logika & Aturan (Backend Server)
```

## Ringkasan

Anda telah mempelajari kerangka dasar **Frontend dan backend**. Gunakan konsep ini saat berdiskusi atau memeriksa hasil kode dari AI.

> **Contoh Prompt untuk AI:** "Tunjukkan file mana di proyek ini yang termasuk frontend dan mana yang backend."$md$, 3, 6, false) ON CONFLICT DO NOTHING;
INSERT INTO public.lessons (id, module_id, slug, judul, konten_md, urutan, estimasi_menit, pratinjau) VALUES ('33333333-3333-4333-8333-000100000004', '22222222-2222-4222-8222-000000000001', 'database', 'Database', $md$## Tujuan Belajar

Memahami fungsi database sebagai penyimpanan data permanen yang terstruktur.

## Poin Utama

- Memori RAM hilang saat aplikasi ditutup; database menyimpan data secara permanen.
- Database relasional (seperti PostgreSQL) menyimpan data dalam tabel dengan baris dan kolom.
- Setiap baris punya ID unik untuk menghubungkan data antartabel.

## Analogi Sederhana

Database seperti lemari arsip rapi dengan map berlabel dan nomor induk unik.

## Contoh Praktis

```sql
CREATE TABLE kursus (
  id uuid PRIMARY KEY,
  judul text NOT NULL
);
```

## Ringkasan

Anda telah mempelajari kerangka dasar **Database**. Gunakan konsep ini saat berdiskusi atau memeriksa hasil kode dari AI.

> **Contoh Prompt untuk AI:** "Rancang daftar tabel dan kolom sederhana untuk menyimpan daftar tugas pengguna."$md$, 4, 7, false) ON CONFLICT DO NOTHING;
INSERT INTO public.lessons (id, module_id, slug, judul, konten_md, urutan, estimasi_menit, pratinjau) VALUES ('33333333-3333-4333-8333-000100000005', '22222222-2222-4222-8222-000000000001', 'apa-yang-terjadi-saat-anda-membuka-sebuah-situs', 'Apa yang terjadi saat Anda membuka sebuah situs', $md$## Tujuan Belajar

Memahami perjalanan permintaan dari mengetik URL hingga halaman tampil di layar.

## Poin Utama

- Browser mencari alamat IP server lewat DNS (buku telepon internet).
- Browser mengirim permintaan HTTP/HTTPS ke server tujuan.
- Server membalas dengan HTML, CSS, dan JavaScript yang dirender browser.

## Analogi Sederhana

Mengetik URL mirip mencari nomor di kontak (DNS), menelepon toko (HTTP), lalu menerima paket tampilan.

## Contoh Praktis

```text
URL -> DNS Lookup -> Koneksi HTTPS -> HTTP GET / -> Respons HTML/CSS/JS -> Render Layar
```

## Ringkasan

Anda telah mempelajari kerangka dasar **Apa yang terjadi saat Anda membuka sebuah situs**. Gunakan konsep ini saat berdiskusi atau memeriksa hasil kode dari AI.

> **Contoh Prompt untuk AI:** "Bantu saya melacak penyebab error 500 saat halaman dibuka, apakah di browser, jaringan, atau server."$md$, 5, 8, false) ON CONFLICT DO NOTHING;
INSERT INTO public.quizzes (id, module_id, judul, nilai_lulus) VALUES ('44444444-4444-4444-8444-000000000001', '22222222-2222-4222-8222-000000000001', 'Kuis Modul 1: Cara Kerja Software', 70) ON CONFLICT DO NOTHING;
INSERT INTO public.questions (id, quiz_id, teks, pilihan, jawaban_benar, penjelasan, urutan) VALUES ('55555555-5555-4555-8555-000100000001', '44444444-4444-4444-8444-000000000001', 'Apa peran utama server dalam arsitektur client-server?', '["Menampilkan warna tombol di browser","Memvalidasi input, menjalankan logika penting, dan menjaga keamanan data","Menggantikan fungsi layar monitor","Menyimpan riwayat tab browser pengguna"]'::jsonb, 1, 'Server berada di lingkungan terkontrol sehingga aman untuk validasi, penilaian, dan akses database.', 1) ON CONFLICT DO NOTHING;
INSERT INTO public.questions (id, quiz_id, teks, pilihan, jawaban_benar, penjelasan, urutan) VALUES ('55555555-5555-4555-8555-000100000002', '44444444-4444-4444-8444-000000000001', 'Mengapa kunci API rahasia tidak boleh diletakkan di kode frontend?', '["Karena membuat warna teks menjadi pudar","Karena kode frontend dikirim ke browser dan dapat dilihat siapa saja","Karena browser hanya mendukung angka","Karena ukuran file CSS menjadi kecil"]'::jsonb, 1, 'Semua kode frontend dapat diinspeksi melalui DevTools browser.', 2) ON CONFLICT DO NOTHING;
INSERT INTO public.questions (id, quiz_id, teks, pilihan, jawaban_benar, penjelasan, urutan) VALUES ('55555555-5555-4555-8555-000100000003', '44444444-4444-4444-8444-000000000001', 'Apa fungsi DNS saat Anda mengetik alamat situs?', '["Mengubah nama domain menjadi alamat IP server","Menghapus cache browser otomatis","Mengompres ukuran gambar","Membuat password pengguna"]'::jsonb, 0, 'DNS menerjemahkan nama domain yang mudah dibaca manusia ke alamat IP komputer server.', 3) ON CONFLICT DO NOTHING;
INSERT INTO public.questions (id, quiz_id, teks, pilihan, jawaban_benar, penjelasan, urutan) VALUES ('55555555-5555-4555-8555-000100000004', '44444444-4444-4444-8444-000000000001', 'Manakah tugas utama lapisan frontend?', '["Menyusun tabel SQL di database","Menampilkan antarmuka, formulir, dan umpan balik interaksi pengguna","Menghash password dengan bcrypt","Mengatur cadangan server"]'::jsonb, 1, 'Frontend berfokus pada antarmuka yang dilihat dan disentuh pengguna di browser.', 4) ON CONFLICT DO NOTHING;
INSERT INTO public.questions (id, quiz_id, teks, pilihan, jawaban_benar, penjelasan, urutan) VALUES ('55555555-5555-4555-8555-000100000005', '44444444-4444-4444-8444-000000000001', 'Mengapa aplikasi membutuhkan database selain variabel di memori?', '["Agar data tetap tersimpan permanen meski server dimatikan atau di-restart","Agar kode JavaScript lebih pendek","Agar CSS tidak perlu dimuat","Agar browser tidak butuh internet"]'::jsonb, 0, 'Data di memori RAM bersifat sementara, sedangkan database menyimpannya secara persisten.', 5) ON CONFLICT DO NOTHING;
INSERT INTO public.questions (id, quiz_id, teks, pilihan, jawaban_benar, penjelasan, urutan) VALUES ('55555555-5555-4555-8555-000100000006', '44444444-4444-4444-8444-000000000001', 'Dalam sebuah situs, apa yang pertama kali dikirim server agar halaman bisa dirender browser?', '["Dokumen HTML beserta referensi CSS dan JavaScript","Kabel jaringan fisik","Installer sistem operasi","File database mentah"]'::jsonb, 0, 'Server mengembalikan HTML, lalu browser memuat CSS untuk gaya dan JS untuk interaktivitas.', 6) ON CONFLICT DO NOTHING;
INSERT INTO public.questions (id, quiz_id, teks, pilihan, jawaban_benar, penjelasan, urutan) VALUES ('55555555-5555-4555-8555-000100000007', '44444444-4444-4444-8444-000000000001', 'Di mana penilaian kuis sebaiknya dijalankan agar tidak bisa dimanipulasi pelajar?', '["Di server","Di console browser","Di localStorage","Di URL query string"]'::jsonb, 0, 'Logika penilaian di server tidak dapat diubah oleh pengguna melalui browser.', 7) ON CONFLICT DO NOTHING;
INSERT INTO public.questions (id, quiz_id, teks, pilihan, jawaban_benar, penjelasan, urutan) VALUES ('55555555-5555-4555-8555-000100000008', '44444444-4444-4444-8444-000000000001', 'Apa hubungan antara software dan aplikasi?', '["Semua aplikasi adalah software yang dibuat untuk kebutuhan pengguna tertentu","Software tidak memakai kode sama sekali","Aplikasi hanya berjalan tanpa komputer","Keduanya selalu berarti hardware"]'::jsonb, 0, 'Software adalah istilah umum program komputer, sedangkan aplikasi ditujukan bagi pengguna akhir.', 8) ON CONFLICT DO NOTHING;

-- Modul 2: 2. Dasar web
INSERT INTO public.modules (id, course_id, judul, urutan) VALUES ('22222222-2222-4222-8222-000000000002', '11111111-1111-4111-8111-000000000001', '2. Dasar web', 2) ON CONFLICT DO NOTHING;
INSERT INTO public.lessons (id, module_id, slug, judul, konten_md, urutan, estimasi_menit, pratinjau) VALUES ('33333333-3333-4333-8333-000200000001', '22222222-2222-4222-8222-000000000002', 'html-css-javascript', 'HTML, CSS, dan JavaScript', $md$## Tujuan Belajar

Mengenal tiga teknologi inti penyusun setiap halaman web.

## Poin Utama

- HTML menentukan struktur dan makna konten (judul, paragraf, tombol, tautan).
- CSS mengatur tampilan visual (warna, jarak, tata letak, ukuran huruf).
- JavaScript memberi perilaku interaktif (klik tombol, ambil data, validasi form).

## Analogi Sederhana

HTML adalah rangka rumah, CSS adalah cat dan dekorasi, JavaScript adalah instalasi listrik dan sakelar.

## Contoh Praktis

```html
<button class="bg-blue-600 text-white px-4 py-2 rounded">Mulai Belajar</button>
```

## Ringkasan

Anda telah mempelajari kerangka dasar **HTML, CSS, dan JavaScript**. Gunakan konsep ini saat berdiskusi atau memeriksa hasil kode dari AI.

> **Contoh Prompt untuk AI:** "Ubah komponen HTML ini agar punya label aksesibilitas yang jelas dan kontras warna baik."$md$, 1, 7, false) ON CONFLICT DO NOTHING;
INSERT INTO public.lessons (id, module_id, slug, judul, konten_md, urutan, estimasi_menit, pratinjau) VALUES ('33333333-3333-4333-8333-000200000002', '22222222-2222-4222-8222-000000000002', 'layout-dan-responsive', 'Layout dan responsive', $md$## Tujuan Belajar

Memahami bagaimana halaman menyesuaikan ukuran layar dari HP 360px hingga desktop.

## Poin Utama

- Desain responsif membuat tata letak nyaman tanpa perlu scroll horizontal di HP.
- Flexbox dan CSS Grid mengatur posisi elemen secara fleksibel.
- Pendekatan mobile-first mendesain layar kecil lebih dulu lalu menambah kolom untuk layar lebar.

## Analogi Sederhana

Air yang menyesuaikan bentuk gelas atau mangkuk tanpa tumpah.

## Contoh Praktis

```html
<div class="grid grid-cols-1 gap-4 md:grid-cols-3">
  <div>Kartu 1</div>
  <div>Kartu 2</div>
  <div>Kartu 3</div>
</div>
```

## Ringkasan

Anda telah mempelajari kerangka dasar **Layout dan responsive**. Gunakan konsep ini saat berdiskusi atau memeriksa hasil kode dari AI.

> **Contoh Prompt untuk AI:** "Periksa komponen ini agar tidak meluber di layar lebar 360px dan tetap rapi di desktop."$md$, 2, 6, false) ON CONFLICT DO NOTHING;
INSERT INTO public.lessons (id, module_id, slug, judul, konten_md, urutan, estimasi_menit, pratinjau) VALUES ('33333333-3333-4333-8333-000200000003', '22222222-2222-4222-8222-000000000002', 'komponen', 'Komponen', $md$## Tujuan Belajar

Memahami konsep komponen UI yang dapat dipakai ulang.

## Poin Utama

- Komponen adalah potongan antarmuka mandiri (misalnya KartuKursus, Tombol, Navbar).
- Komponen menerima data lewat props agar bisa menampilkan isi berbeda dengan bentuk seragam.
- Memecah halaman menjadi komponen kecil memudahkan AI dan manusia merawat kode.

## Analogi Sederhana

Balok LEGO dengan bentuk standar yang bisa dirangkai menjadi berbagai bangunan.

## Contoh Praktis

```tsx
export function KartuKursus({ judul, level }: { judul: string; level: string }) {
  return <div className="rounded-lg border p-4"><h3>{judul}</h3><span>{level}</span></div>;
}
```

## Ringkasan

Anda telah mempelajari kerangka dasar **Komponen**. Gunakan konsep ini saat berdiskusi atau memeriksa hasil kode dari AI.

> **Contoh Prompt untuk AI:** "Ekstrak bagian kartu yang berulang ini menjadi satu komponen terpisah dengan props yang jelas."$md$, 3, 6, false) ON CONFLICT DO NOTHING;
INSERT INTO public.lessons (id, module_id, slug, judul, konten_md, urutan, estimasi_menit, pratinjau) VALUES ('33333333-3333-4333-8333-000200000004', '22222222-2222-4222-8222-000000000002', 'cara-membaca-struktur-proyek-web', 'Cara membaca struktur proyek web', $md$## Tujuan Belajar

Mampu menavigasi folder utama pada proyek Next.js dan TypeScript.

## Poin Utama

- package.json mencatat daftar library yang dipasang dan perintah npm run.
- src/app berisi rute halaman sesuai nama folder (misal /kursus -> src/app/kursus/page.tsx).
- src/components menyimpan komponen UI, sedangkan src/lib menyimpan logika dan koneksi database.

## Analogi Sederhana

Daftar isi buku dan peta ruangan gedung sebelum Anda mencari satu berkas spesifik.

## Contoh Praktis

```text
src/app/kursus/page.tsx   -> Halaman /kursus
src/components/ui/       -> Tombol, Input, Kartu
src/lib/validasi/        -> Skema Zod
```

## Ringkasan

Anda telah mempelajari kerangka dasar **Cara membaca struktur proyek web**. Gunakan konsep ini saat berdiskusi atau memeriksa hasil kode dari AI.

> **Contoh Prompt untuk AI:** "Jelaskan fungsi setiap folder di root proyek ini sebelum kita mulai mengubah kode."$md$, 4, 7, false) ON CONFLICT DO NOTHING;
INSERT INTO public.quizzes (id, module_id, judul, nilai_lulus) VALUES ('44444444-4444-4444-8444-000000000002', '22222222-2222-4222-8222-000000000002', 'Kuis Modul 2: Dasar Web', 70) ON CONFLICT DO NOTHING;
INSERT INTO public.questions (id, quiz_id, teks, pilihan, jawaban_benar, penjelasan, urutan) VALUES ('55555555-5555-4555-8555-000200000001', '44444444-4444-4444-8444-000000000002', 'Manakah peran HTML dalam sebuah halaman web?', '["Mengatur warna gradasi latar","Menyusun struktur dan makna konten seperti judul, teks, dan tautan","Menyimpan data ke PostgreSQL","Mengompilasi TypeScript"]'::jsonb, 1, 'HTML mendefinisikan struktur semantik dokumen web.', 1) ON CONFLICT DO NOTHING;
INSERT INTO public.questions (id, quiz_id, teks, pilihan, jawaban_benar, penjelasan, urutan) VALUES ('55555555-5555-4555-8555-000200000002', '44444444-4444-4444-8444-000000000002', 'Apa fungsi utama CSS?', '["Mengatur gaya visual, warna, spasi, dan tata letak","Menangani query database","Mengirim email reset password","Menghasilkan token sesi"]'::jsonb, 0, 'CSS bertanggung jawab atas presentasi dan tata letak antarmuka.', 2) ON CONFLICT DO NOTHING;
INSERT INTO public.questions (id, quiz_id, teks, pilihan, jawaban_benar, penjelasan, urutan) VALUES ('55555555-5555-4555-8555-000200000003', '44444444-4444-4444-8444-000000000002', 'Apa tujuan desain web responsif?', '["Halaman hanya bisa dibuka di monitor besar","Tampilan beradaptasi rapi di layar sempit (360px) maupun desktop","Menghapus semua gambar di mobile","Memaksa pengguna memperbesar layar manual"]'::jsonb, 1, 'Responsif memastikan keterbacaan dan kenyamanan navigasi di berbagai ukuran layar.', 3) ON CONFLICT DO NOTHING;
INSERT INTO public.questions (id, quiz_id, teks, pilihan, jawaban_benar, penjelasan, urutan) VALUES ('55555555-5555-4555-8555-000200000004', '44444444-4444-4444-8444-000000000002', 'Mengapa antarmuka web modern dipecah menjadi komponen kecil?', '["Agar lebih mudah dipakai ulang, diuji, dan dirawat","Agar jumlah file menjadi ribuan tanpa alasan","Agar tidak bisa dibuka di browser","Agar CSS tidak berfungsi"]'::jsonb, 0, 'Komponen mencegah duplikasi kode UI dan menjaga perubahan tetap terlokalisasi.', 4) ON CONFLICT DO NOTHING;
INSERT INTO public.questions (id, quiz_id, teks, pilihan, jawaban_benar, penjelasan, urutan) VALUES ('55555555-5555-4555-8555-000200000005', '44444444-4444-4444-8444-000000000002', 'File apa yang menyimpan daftar dependensi dan script npm pada proyek Node/Next.js?', '["README.md","package.json",".gitignore","globals.css"]'::jsonb, 1, 'package.json mendefinisikan dependencies, devDependencies, dan scripts.', 5) ON CONFLICT DO NOTHING;
INSERT INTO public.questions (id, quiz_id, teks, pilihan, jawaban_benar, penjelasan, urutan) VALUES ('55555555-5555-4555-8555-000200000006', '44444444-4444-4444-8444-000000000002', 'Dalam App Router Next.js, file apa yang mendefinisikan tampilan halaman untuk rute /kursus?', '["src/app/kursus/page.tsx","src/kursus.html","public/kursus.js","package.json"]'::jsonb, 0, 'Konvensi App Router menggunakan page.tsx di dalam folder rute.', 6) ON CONFLICT DO NOTHING;
INSERT INTO public.questions (id, quiz_id, teks, pilihan, jawaban_benar, penjelasan, urutan) VALUES ('55555555-5555-4555-8555-000200000007', '44444444-4444-4444-8444-000000000002', 'Apa arti props dalam komponen React?', '["Data masukan yang dikirim dari komponen induk ke komponen anak","Nama database produksi","Password admin","Perintah Git untuk mengunggah kode"]'::jsonb, 0, 'Props memungkinkan satu komponen dirender ulang dengan data berbeda.', 7) ON CONFLICT DO NOTHING;
INSERT INTO public.questions (id, quiz_id, teks, pilihan, jawaban_benar, penjelasan, urutan) VALUES ('55555555-5555-4555-8555-000200000008', '44444444-4444-4444-8444-000000000002', 'Class Tailwind ''grid-cols-1 md:grid-cols-3'' berarti apa?', '["1 kolom di layar kecil dan 3 kolom mulai layar ukuran medium ke atas","Selalu 3 kolom di HP 360px","Menyembunyikan elemen di desktop","Menghapus jarak antar kartu"]'::jsonb, 0, 'Tailwind menerapkan pendekatan mobile-first dengan prefix breakpoint seperti md:.', 8) ON CONFLICT DO NOTHING;

-- Modul 3: 3. Data dan API
INSERT INTO public.modules (id, course_id, judul, urutan) VALUES ('22222222-2222-4222-8222-000000000003', '11111111-1111-4111-8111-000000000001', '3. Data dan API', 3) ON CONFLICT DO NOTHING;
INSERT INTO public.lessons (id, module_id, slug, judul, konten_md, urutan, estimasi_menit, pratinjau) VALUES ('33333333-3333-4333-8333-000300000001', '22222222-2222-4222-8222-000000000003', 'apa-itu-api', 'Apa itu API', $md$## Tujuan Belajar

Memahami API sebagai jembatan komunikasi antara satu sistem dan sistem lain.

## Poin Utama

- API (Application Programming Interface) adalah aturan dan pintu komunikasi antarprogram.
- Frontend meminta data ke backend melalui endpoint API atau Server Action.
- API membatasi apa yang boleh diminta dan apa yang boleh dikembalikan.

## Analogi Sederhana

Pelayan restoran yang membawa pesanan dari meja tamu ke dapur, lalu mengantar makanan sesuai menu.

## Contoh Praktis

```text
GET /api/kursus  --> Meminta daftar kursus terbit
POST /api/kuis   --> Mengirim jawaban kuis untuk dinilai server
```

## Ringkasan

Anda telah mempelajari kerangka dasar **Apa itu API**. Gunakan konsep ini saat berdiskusi atau memeriksa hasil kode dari AI.

> **Contoh Prompt untuk AI:** "Buatkan kontrak API sederhana (request dan response) untuk mengambil detail satu kursus."$md$, 1, 6, false) ON CONFLICT DO NOTHING;
INSERT INTO public.lessons (id, module_id, slug, judul, konten_md, urutan, estimasi_menit, pratinjau) VALUES ('33333333-3333-4333-8333-000300000002', '22222222-2222-4222-8222-000000000003', 'json', 'JSON', $md$## Tujuan Belajar

Mampu membaca dan menulis format pertukaran data JSON.

## Poin Utama

- JSON (JavaScript Object Notation) memakai pasangan kunci dan nilai.
- Kunci dan teks di JSON wajib memakai tanda kutip ganda.
- JSON mendukung teks, angka, boolean, array, dan objek bersarang.

## Analogi Sederhana

Formulir standar internasional yang bisa dibaca semua bahasa pemrograman.

## Contoh Praktis

```json
{
  "judul": "Dasar Vibe Coding",
  "level": "Pemula",
  "terbit": true,
  "modul": ["Cara kerja software", "Dasar web"]
}
```

## Ringkasan

Anda telah mempelajari kerangka dasar **JSON**. Gunakan konsep ini saat berdiskusi atau memeriksa hasil kode dari AI.

> **Contoh Prompt untuk AI:** "Periksa apakah struktur JSON berikut valid dan ubah agar sesuai skema Zod ini."$md$, 2, 5, false) ON CONFLICT DO NOTHING;
INSERT INTO public.lessons (id, module_id, slug, judul, konten_md, urutan, estimasi_menit, pratinjau) VALUES ('33333333-3333-4333-8333-000300000003', '22222222-2222-4222-8222-000000000003', 'fetch-data-di-frontend', 'Fetch data di frontend (loading, sukses, error)', $md$## Tujuan Belajar

Memahami tiga keadaan wajib saat mengambil data: memuat, sukses, dan gagal.

## Poin Utama

- Pengambilan data lewat jaringan membutuhkan waktu (asinkron).
- Selalu sediakan indikator loading agar pengguna tahu proses sedang berjalan.
- Tangani error dengan pesan jelas dan opsi coba lagi, jangan biarkan layar kosong.

## Analogi Sederhana

Memesan paket online: ada status sedang diproses, berhasil diterima, atau gagal kirim.

## Contoh Praktis

```typescript
const res = await fetch("/api/contoh");
if (!res.ok) throw new Error("Gagal memuat data");
const data = await res.json();
```

## Ringkasan

Anda telah mempelajari kerangka dasar **Fetch data di frontend (loading, sukses, error)**. Gunakan konsep ini saat berdiskusi atau memeriksa hasil kode dari AI.

> **Contoh Prompt untuk AI:** "Tambahkan tampilan state loading, kosong, dan error yang ramah pengguna pada komponen ini."$md$, 3, 7, false) ON CONFLICT DO NOTHING;
INSERT INTO public.lessons (id, module_id, slug, judul, konten_md, urutan, estimasi_menit, pratinjau) VALUES ('33333333-3333-4333-8333-000300000004', '22222222-2222-4222-8222-000000000003', 'mengirim-data-post', 'Mengirim data (POST)', $md$## Tujuan Belajar

Memahami pengiriman data formulir dari client ke server secara aman.

## Poin Utama

- Metode POST mengirim data di body permintaan, bukan di URL.
- Server wajib memvalidasi ulang semua data yang diterima dengan Zod.
- Hindari mengirim data sensitif seperti password melalui parameter URL GET.

## Analogi Sederhana

Mengirim surat tertutup dalam amplop (POST) dibanding menulisnya di kartu pos terbuka (GET).

## Contoh Praktis

```typescript
await fetch("/api/proyek", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ tautanRepo, tautanDemo }),
});
```

## Ringkasan

Anda telah mempelajari kerangka dasar **Mengirim data (POST)**. Gunakan konsep ini saat berdiskusi atau memeriksa hasil kode dari AI.

> **Contoh Prompt untuk AI:** "Pastikan aksi server ini memvalidasi seluruh field FormData memakai Zod sebelum menulis ke database."$md$, 4, 6, false) ON CONFLICT DO NOTHING;
INSERT INTO public.lessons (id, module_id, slug, judul, konten_md, urutan, estimasi_menit, pratinjau) VALUES ('33333333-3333-4333-8333-000300000005', '22222222-2222-4222-8222-000000000003', 'rest-dan-status-code', 'REST dan status code', $md$## Tujuan Belajar

Membaca arti kode status HTTP saat membangun atau mendebug aplikasi.

## Poin Utama

- 200 / 201: permintaan berhasil.
- 400 / 401 / 403 / 404: kesalahan di sisi permintaan (input tidak valid, belum login, dilarang, tidak ada).
- 500: kesalahan tak terduga di server.

## Analogi Sederhana

Lampu indikator pada mesin yang langsung memberi tahu letak masalahnya.

## Contoh Praktis

```text
200 OK | 201 Created | 400 Bad Request | 401 Unauthorized | 403 Forbidden | 404 Not Found | 500 Server Error
```

## Ringkasan

Anda telah mempelajari kerangka dasar **REST dan status code**. Gunakan konsep ini saat berdiskusi atau memeriksa hasil kode dari AI.

> **Contoh Prompt untuk AI:** "Endpoint saya mengembalikan status 403 Forbidden. Jelaskan kemungkinan penyebab hak aksesnya."$md$, 5, 6, false) ON CONFLICT DO NOTHING;
INSERT INTO public.lessons (id, module_id, slug, judul, konten_md, urutan, estimasi_menit, pratinjau) VALUES ('33333333-3333-4333-8333-000300000006', '22222222-2222-4222-8222-000000000003', 'crud', 'CRUD', $md$## Tujuan Belajar

Mengenal pola dasar hampir semua aplikasi: Create, Read, Update, Delete.

## Poin Utama

- Create (POST/INSERT): membuat data baru.
- Read (GET/SELECT): membaca atau mencari data.
- Update (PATCH/PUT/UPDATE) & Delete (DELETE): mengubah dan menghapus data.

## Analogi Sederhana

Mengelola catatan di buku agenda: menulis baru, membaca, mengoreksi, dan mencoret.

## Contoh Praktis

```text
Create -> Tambah kursus
Read   -> Tampilkan katalog
Update -> Edit konten materi
Delete -> Hapus draf kursus
```

## Ringkasan

Anda telah mempelajari kerangka dasar **CRUD**. Gunakan konsep ini saat berdiskusi atau memeriksa hasil kode dari AI.

> **Contoh Prompt untuk AI:** "Buatkan daftar alur CRUD lengkap untuk entitas modul termasuk validasi dan hak akses admin."$md$, 6, 6, false) ON CONFLICT DO NOTHING;
INSERT INTO public.quizzes (id, module_id, judul, nilai_lulus) VALUES ('44444444-4444-4444-8444-000000000003', '22222222-2222-4222-8222-000000000003', 'Kuis Modul 3: Data dan API', 70) ON CONFLICT DO NOTHING;
INSERT INTO public.questions (id, quiz_id, teks, pilihan, jawaban_benar, penjelasan, urutan) VALUES ('55555555-5555-4555-8555-000300000001', '44444444-4444-4444-8444-000000000003', 'Apa kepanjangan dan fungsi utama API?', '["Application Programming Interface, jembatan komunikasi antarsistem","Auto Page Index, alat pembuat warna CSS","Advanced Password Input, komponen login","Application Print Image, alat cetak PDF"]'::jsonb, 0, 'API mendefinisikan cara program saling bertukar data dan layanan.', 1) ON CONFLICT DO NOTHING;
INSERT INTO public.questions (id, quiz_id, teks, pilihan, jawaban_benar, penjelasan, urutan) VALUES ('55555555-5555-4555-8555-000300000002', '44444444-4444-4444-8444-000000000003', 'Manakah penulisan JSON yang benar?', '["{ nama: ''Budi'' }","{\"nama\": \"Budi\", \"aktif\": true}","(''nama'' => ''Budi'')","<nama>Budi</nama>"]'::jsonb, 1, 'JSON mewajibkan tanda kutip ganda untuk nama kunci dan string.', 2) ON CONFLICT DO NOTHING;
INSERT INTO public.questions (id, quiz_id, teks, pilihan, jawaban_benar, penjelasan, urutan) VALUES ('55555555-5555-4555-8555-000300000003', '44444444-4444-4444-8444-000000000003', 'Tiga status UI apa yang wajib disiapkan saat mengambil data asinkron?', '["Merah, kuning, hijau","Memuat (loading), berhasil (sukses), dan gagal (error)","Login, logout, reset","Draft, arsip, hapus"]'::jsonb, 1, 'Menangani ketiga state mencegah layar kosong atau aplikasi tampak macet.', 3) ON CONFLICT DO NOTHING;
INSERT INTO public.questions (id, quiz_id, teks, pilihan, jawaban_benar, penjelasan, urutan) VALUES ('55555555-5555-4555-8555-000300000004', '44444444-4444-4444-8444-000000000003', 'Kode status HTTP 401 dan 403 berturut-turut menunjukkan apa?', '["Server mati dan halaman sukses","Belum terautentikasi (401) dan tidak punya izin akses (403)","Data berhasil dibuat dan dihapus","Koneksi internet terputus"]'::jsonb, 1, '401 berarti belum login/kredensial tidak valid; 403 berarti sudah login tetapi tidak berhak.', 4) ON CONFLICT DO NOTHING;
INSERT INTO public.questions (id, quiz_id, teks, pilihan, jawaban_benar, penjelasan, urutan) VALUES ('55555555-5555-4555-8555-000300000005', '44444444-4444-4444-8444-000000000003', 'Mengapa pengiriman password dan formulir penting memakai POST, bukan GET?', '["Agar data dikirim di body permintaan, bukan terbuka di URL","Agar URL menjadi lebih panjang","Agar browser tidak memakai HTTPS","Agar data langsung terhapus"]'::jsonb, 0, 'Parameter GET terlihat di URL, riwayat browser, dan log server.', 5) ON CONFLICT DO NOTHING;
INSERT INTO public.questions (id, quiz_id, teks, pilihan, jawaban_benar, penjelasan, urutan) VALUES ('55555555-5555-4555-8555-000300000006', '44444444-4444-4444-8444-000000000003', 'Apa arti singkatan CRUD dalam pengembangan aplikasi?', '["Create, Read, Update, Delete","Copy, Run, Upload, Debug","Check, Render, Use, Deploy","Compile, Reset, Undo, Drop"]'::jsonb, 0, 'CRUD adalah empat operasi dasar pengelolaan data persisten.', 6) ON CONFLICT DO NOTHING;
INSERT INTO public.questions (id, quiz_id, teks, pilihan, jawaban_benar, penjelasan, urutan) VALUES ('55555555-5555-4555-8555-000300000007', '44444444-4444-4444-8444-000000000003', 'Kode status HTTP 404 menandakan apa?', '["Resource atau halaman yang diminta tidak ditemukan","Server berhasil menyimpan data baru","Input formulir sudah valid","Koneksi database sangat cepat"]'::jsonb, 0, '404 Not Found muncul saat rute atau data tidak ada.', 7) ON CONFLICT DO NOTHING;
INSERT INTO public.questions (id, quiz_id, teks, pilihan, jawaban_benar, penjelasan, urutan) VALUES ('55555555-5555-4555-8555-000300000008', '44444444-4444-4444-8444-000000000003', 'Mengapa server tetap wajib memvalidasi data POST dengan Zod meskipun form HTML sudah punya atribut required?', '["Karena permintaan POST bisa dikirim langsung tanpa lewat form HTML","Karena Zod mengubah warna form","Karena HTML tidak punya tombol submit","Karena database tidak menerima teks"]'::jsonb, 0, 'Pengguna atau skrip dapat memanggil endpoint langsung dan melewati validasi browser.', 8) ON CONFLICT DO NOTHING;

-- Modul 4: 4. Database dan keamanan
INSERT INTO public.modules (id, course_id, judul, urutan) VALUES ('22222222-2222-4222-8222-000000000004', '11111111-1111-4111-8111-000000000001', '4. Database dan keamanan', 4) ON CONFLICT DO NOTHING;
INSERT INTO public.lessons (id, module_id, slug, judul, konten_md, urutan, estimasi_menit, pratinjau) VALUES ('33333333-3333-4333-8333-000400000001', '22222222-2222-4222-8222-000000000004', 'tabel-dan-relasi', 'Tabel dan relasi', $md$## Tujuan Belajar

Memahami hubungan antartabel menggunakan Primary Key dan Foreign Key.

## Poin Utama

- Primary Key (PK) mengidentifikasi setiap baris secara unik.
- Foreign Key (FK) menghubungkan baris di satu tabel ke tabel lain (misal module.course_id -> courses.id).
- Relasi mencegah duplikasi data dan menjaga konsistensi.

## Analogi Sederhana

Nomor induk siswa di daftar nilai yang merujuk ke buku induk data siswa.

## Contoh Praktis

```sql
CREATE TABLE modules (
  id uuid PRIMARY KEY,
  course_id uuid REFERENCES courses(id) ON DELETE CASCADE
);
```

## Ringkasan

Anda telah mempelajari kerangka dasar **Tabel dan relasi**. Gunakan konsep ini saat berdiskusi atau memeriksa hasil kode dari AI.

> **Contoh Prompt untuk AI:** "Periksa skema tabel ini dan pastikan relasi foreign key serta indeks pencariannya sudah tepat."$md$, 1, 7, false) ON CONFLICT DO NOTHING;
INSERT INTO public.lessons (id, module_id, slug, judul, konten_md, urutan, estimasi_menit, pratinjau) VALUES ('33333333-3333-4333-8333-000400000002', '22222222-2222-4222-8222-000000000004', 'query-sql-dasar', 'Query SQL dasar', $md$## Tujuan Belajar

Mengenal perintah dasar SQL untuk membaca dan memfilter data.

## Poin Utama

- SELECT memilih kolom yang ingin diambil; hindari SELECT * untuk tabel sensitif.
- WHERE menyaring baris berdasarkan kondisi tertentu.
- ORDER BY dan LIMIT mengurutkan serta membatasi jumlah hasil.

## Analogi Sederhana

Meminta pustakawan mencarikan buku kategori tertentu yang terbit tahun terbaru.

## Contoh Praktis

```sql
SELECT id, judul, level
FROM courses
WHERE status = 'terbit'
ORDER BY created_at ASC;
```

## Ringkasan

Anda telah mempelajari kerangka dasar **Query SQL dasar**. Gunakan konsep ini saat berdiskusi atau memeriksa hasil kode dari AI.

> **Contoh Prompt untuk AI:** "Tuliskan query SQL yang hanya mengambil kolom publik tanpa mengekspos kolom jawaban_benar."$md$, 2, 6, false) ON CONFLICT DO NOTHING;
INSERT INTO public.lessons (id, module_id, slug, judul, konten_md, urutan, estimasi_menit, pratinjau) VALUES ('33333333-3333-4333-8333-000400000003', '22222222-2222-4222-8222-000000000004', 'autentikasi-dan-otorisasi', 'Autentikasi dan otorisasi', $md$## Tujuan Belajar

Membedakan verifikasi identitas (siapa Anda) dengan izin akses (apa yang boleh dilakukan).

## Poin Utama

- Autentikasi memeriksa identitas pengguna saat masuk (email & password).
- Otorisasi memeriksa hak akses peran (pelajar tidak boleh mengakses /admin).
- Row Level Security (RLS) menegakkan otorisasi langsung di level database.

## Analogi Sederhana

Autentikasi adalah KTP di gerbang gedung; otorisasi adalah kartu akses yang hanya membuka lantai tertentu.

## Contoh Praktis

```sql
CREATE POLICY "hanya_milik_sendiri"
ON lesson_progress FOR SELECT
USING (user_id = auth.uid());
```

## Ringkasan

Anda telah mempelajari kerangka dasar **Autentikasi dan otorisasi**. Gunakan konsep ini saat berdiskusi atau memeriksa hasil kode dari AI.

> **Contoh Prompt untuk AI:** "Audit kebijakan RLS berikut agar pelajar A tidak pernah bisa membaca progres pelajar B."$md$, 3, 7, false) ON CONFLICT DO NOTHING;
INSERT INTO public.lessons (id, module_id, slug, judul, konten_md, urutan, estimasi_menit, pratinjau) VALUES ('33333333-3333-4333-8333-000400000004', '22222222-2222-4222-8222-000000000004', 'hash-password-dan-token', 'Hash password dan token', $md$## Tujuan Belajar

Memahami mengapa password tidak boleh disimpan polos dan cara kerja token sesi.

## Poin Utama

- Hashing mengubah password secara satu arah sehingga tidak bisa dikembalikan ke teks asli.
- Setelah login berhasil, server memberi token sesi (cookie HttpOnly) agar pengguna tetap dikenali.
- Jangan pernah mencatat password mentah di log server.

## Analogi Sederhana

Sidik jari digital: sistem mencocokkan sidik jari baru tanpa menyimpan bentuk asli kuncinya.

## Contoh Praktis

```text
Password Asli ---> [Hash Satu Arah] ---> Disimpan di DB
Login Berhasil ---> Cookie Sesi HttpOnly ---> Verifikasi Permintaan Berikutnya
```

## Ringkasan

Anda telah mempelajari kerangka dasar **Hash password dan token**. Gunakan konsep ini saat berdiskusi atau memeriksa hasil kode dari AI.

> **Contoh Prompt untuk AI:** "Jelaskan mengapa proyek ini memakai Supabase Auth daripada menulis penyimpanan password sendiri."$md$, 4, 6, false) ON CONFLICT DO NOTHING;
INSERT INTO public.lessons (id, module_id, slug, judul, konten_md, urutan, estimasi_menit, pratinjau) VALUES ('33333333-3333-4333-8333-000400000005', '22222222-2222-4222-8222-000000000004', 'environment-variable-dan-rahasia', 'Environment variable dan rahasia', $md$## Tujuan Belajar

Menjaga kunci API dan kredensial agar tidak pernah bocor ke GitHub atau browser.

## Poin Utama

- Simpan kunci rahasia di file .env.local yang diabaikan oleh .gitignore.
- Sediakan .env.example berisi nama variabel tanpa nilai rahasia.
- Variabel berawalan NEXT_PUBLIC_ terbaca di browser; rahasia server tidak boleh memakai awalan tersebut.

## Analogi Sederhana

Menyimpan kode PIN di brankas terpisah, bukan menuliskannya di sampul buku catatan umum.

## Contoh Praktis

```env
NEXT_PUBLIC_SUPABASE_URL=https://proyek.supabase.co
SUPABASE_SERVICE_ROLE_KEY=hanya-di-server-jangan-commit
```

## Ringkasan

Anda telah mempelajari kerangka dasar **Environment variable dan rahasia**. Gunakan konsep ini saat berdiskusi atau memeriksa hasil kode dari AI.

> **Contoh Prompt untuk AI:** "Periksa seluruh repo apakah ada kunci rahasia yang tidak sengaja tertulis di kode atau Git."$md$, 5, 6, false) ON CONFLICT DO NOTHING;
INSERT INTO public.quizzes (id, module_id, judul, nilai_lulus) VALUES ('44444444-4444-4444-8444-000000000004', '22222222-2222-4222-8222-000000000004', 'Kuis Modul 4: Database dan Keamanan', 70) ON CONFLICT DO NOTHING;
INSERT INTO public.questions (id, quiz_id, teks, pilihan, jawaban_benar, penjelasan, urutan) VALUES ('55555555-5555-4555-8555-000400000001', '44444444-4444-4444-8444-000000000004', 'Apa perbedaan autentikasi dan otorisasi?', '["Autentikasi mengecek siapa pengguna; otorisasi mengecek hak akses apa yang dimilikinya","Keduanya sama persis","Otorisasi selalu terjadi sebelum pendaftaran","Autentikasi hanya untuk admin"]'::jsonb, 0, 'Login memverifikasi identitas (autentikasi), sedangkan peran dan RLS membatasi akses (otorisasi).', 1) ON CONFLICT DO NOTHING;
INSERT INTO public.questions (id, quiz_id, teks, pilihan, jawaban_benar, penjelasan, urutan) VALUES ('55555555-5555-4555-8555-000400000002', '44444444-4444-4444-8444-000000000004', 'Apa fungsi Foreign Key pada tabel database?', '["Menghubungkan baris dengan tabel lain untuk menjaga konsistensi relasi","Mengubah warna halaman web","Mempercepat animasi CSS","Menghapus kebutuhan password"]'::jsonb, 0, 'Foreign Key mengaitkan record anak ke record induk yang valid.', 2) ON CONFLICT DO NOTHING;
INSERT INTO public.questions (id, quiz_id, teks, pilihan, jawaban_benar, penjelasan, urutan) VALUES ('55555555-5555-4555-8555-000400000003', '44444444-4444-4444-8444-000000000004', 'Mengapa password harus di-hash sebelum disimpan?', '["Agar tidak ada yang bisa membaca password asli meskipun database bocor","Agar panjang password selalu 3 huruf","Agar pengguna tidak perlu login","Agar bisa dikirim lewat query URL"]'::jsonb, 0, 'Hash satu arah mencegah pemulihan teks asli password.', 3) ON CONFLICT DO NOTHING;
INSERT INTO public.questions (id, quiz_id, teks, pilihan, jawaban_benar, penjelasan, urutan) VALUES ('55555555-5555-4555-8555-000400000004', '44444444-4444-4444-8444-000000000004', 'Apa peran Row Level Security (RLS) di PostgreSQL/Supabase?', '["Membatasi baris data mana yang boleh dibaca atau ditulis langsung di level database","Mengatur resolusi gambar","Menggantikan React di frontend","Membuat sitemap XML"]'::jsonb, 0, 'RLS tetap melindungi data meskipun ada celah di kode frontend.', 4) ON CONFLICT DO NOTHING;
INSERT INTO public.questions (id, quiz_id, teks, pilihan, jawaban_benar, penjelasan, urutan) VALUES ('55555555-5555-4555-8555-000400000005', '44444444-4444-4444-8444-000000000004', 'Mengapa SUPABASE_SERVICE_ROLE_KEY dilarang memakai awalan NEXT_PUBLIC_?', '["Karena awalan NEXT_PUBLIC_ akan membundel nilainya ke browser pengguna","Karena Next.js hanya mendukung huruf kecil","Karena variabel server tidak boleh punya garis bawah","Karena browser membutuhkan service role key"]'::jsonb, 0, 'Variabel NEXT_PUBLIC_ dikirim ke sisi klien dan dapat dilihat siapa pun.', 5) ON CONFLICT DO NOTHING;
INSERT INTO public.questions (id, quiz_id, teks, pilihan, jawaban_benar, penjelasan, urutan) VALUES ('55555555-5555-4555-8555-000400000006', '44444444-4444-4444-8444-000000000004', 'File apa yang seharusnya dicantumkan di .gitignore agar kredensial lokal tidak ikut ter-commit?', '[".env.example",".env.local dan .env*","README.md","tsconfig.json"]'::jsonb, 1, '.env.example aman dibagikan sebagai templat, sedangkan .env* berisi rahasia harus diabaikan Git.', 6) ON CONFLICT DO NOTHING;
INSERT INTO public.questions (id, quiz_id, teks, pilihan, jawaban_benar, penjelasan, urutan) VALUES ('55555555-5555-4555-8555-000400000007', '44444444-4444-4444-8444-000000000004', 'Apa dampak memakai SELECT * pada tabel soal yang memiliki kolom jawaban_benar untuk klien?', '["Kunci jawaban ikut terkirim ke tab Network browser sebelum kuis dikumpulkan","Halaman otomatis menjadi mode gelap","Koneksi database terputus","CSS tidak dimuat"]'::jsonb, 0, 'Selalu pilih kolom aman atau gunakan fungsi server/RPC khusus tanpa kunci jawaban.', 7) ON CONFLICT DO NOTHING;
INSERT INTO public.questions (id, quiz_id, teks, pilihan, jawaban_benar, penjelasan, urutan) VALUES ('55555555-5555-4555-8555-000400000008', '44444444-4444-4444-8444-000000000004', 'Apa tujuan klausa ON DELETE CASCADE pada relasi modul ke kursus?', '["Otomatis menghapus modul terkait jika kursus dihapus agar tidak menjadi data yatim","Menyalin kursus ke server lain","Mengubah status kursus menjadi draf","Mengirim email ke semua pelajar"]'::jsonb, 0, 'ON DELETE CASCADE menjaga integritas referensial tabel anak.', 8) ON CONFLICT DO NOTHING;

-- Modul 5: 5. Alat developer
INSERT INTO public.modules (id, course_id, judul, urutan) VALUES ('22222222-2222-4222-8222-000000000005', '11111111-1111-4111-8111-000000000001', '5. Alat developer', 5) ON CONFLICT DO NOTHING;
INSERT INTO public.lessons (id, module_id, slug, judul, konten_md, urutan, estimasi_menit, pratinjau) VALUES ('33333333-3333-4333-8333-000500000001', '22222222-2222-4222-8222-000000000005', 'terminal', 'Terminal', $md$## Tujuan Belajar

Nyaman menjalankan perintah dasar di terminal untuk mengembangkan dan menguji aplikasi.

## Poin Utama

- Terminal menjalankan perintah teks langsung ke sistem operasi dan proyek.
- Perintah penting harian: melihat lokasi folder, menjalankan dev server, tes, dan build.
- Selalu periksa direktori kerja aktif sebelum menjalankan perintah.

## Analogi Sederhana

Berbicara langsung lewat pesan teks singkat kepada sistem daripada mengklik menu satu per satu.

## Contoh Praktis

```bash
npm run dev    # Jalankan server lokal
npm test       # Jalankan unit test
npm run build  # Uji kompilasi produksi
```

## Ringkasan

Anda telah mempelajari kerangka dasar **Terminal**. Gunakan konsep ini saat berdiskusi atau memeriksa hasil kode dari AI.

> **Contoh Prompt untuk AI:** "Perintah terminal apa yang harus saya jalankan untuk memverifikasi aplikasi sebelum commit?"$md$, 1, 6, false) ON CONFLICT DO NOTHING;
INSERT INTO public.lessons (id, module_id, slug, judul, konten_md, urutan, estimasi_menit, pratinjau) VALUES ('33333333-3333-4333-8333-000500000002', '22222222-2222-4222-8222-000000000005', 'package-manager', 'Package manager', $md$## Tujuan Belajar

Memahami cara npm memasang library siap pakai dan menjaga versi lewat lockfile.

## Poin Utama

- Package manager (npm) mengunduh library seperti Zod, Vitest, atau Tailwind ke node_modules.
- package-lock.json mengunci versi persis agar proyek berjalan sama di komputer lain.
- Folder node_modules tidak perlu dimasukkan ke Git karena bisa dipasang ulang lewat npm install.

## Analogi Sederhana

Daftar bahan belanja (package.json) dan struk rincian merek persisnya (package-lock.json).

## Contoh Praktis

```bash
npm install zod
npm install -D vitest
```

## Ringkasan

Anda telah mempelajari kerangka dasar **Package manager**. Gunakan konsep ini saat berdiskusi atau memeriksa hasil kode dari AI.

> **Contoh Prompt untuk AI:** "Apakah saya perlu memasang library baru atau cukup memakai dependensi yang sudah ada di package.json?"$md$, 2, 5, false) ON CONFLICT DO NOTHING;
INSERT INTO public.lessons (id, module_id, slug, judul, konten_md, urutan, estimasi_menit, pratinjau) VALUES ('33333333-3333-4333-8333-000500000003', '22222222-2222-4222-8222-000000000005', 'git-dan-github', 'Git dan GitHub (commit, branch, merge)', $md$## Tujuan Belajar

Menggunakan Git untuk menyimpan riwayat perubahan aman dan berkolaborasi lewat GitHub.

## Poin Utama

- Commit merekam titik simpan perubahan kecil yang jelas pesannya.
- Branch memungkinkan eksperimen fitur baru tanpa merusak kode utama.
- Merge menggabungkan branch fitur kembali ke branch utama setelah diuji.

## Analogi Sederhana

Save point di game: jika eksperimen gagal, Anda bisa kembali ke titik aman sebelumnya.

## Contoh Praktis

```bash
git status
git add -A
git commit -m "feat: tambah validasi formulir"
```

## Ringkasan

Anda telah mempelajari kerangka dasar **Git dan GitHub (commit, branch, merge)**. Gunakan konsep ini saat berdiskusi atau memeriksa hasil kode dari AI.

> **Contoh Prompt untuk AI:** "Periksa git status dan git diff saat ini, lalu sarankan pesan commit yang singkat dan jelas."$md$, 3, 7, false) ON CONFLICT DO NOTHING;
INSERT INTO public.lessons (id, module_id, slug, judul, konten_md, urutan, estimasi_menit, pratinjau) VALUES ('33333333-3333-4333-8333-000500000004', '22222222-2222-4222-8222-000000000005', 'cara-membaca-error', 'Cara membaca error', $md$## Tujuan Belajar

Tidak panik saat melihat pesan error merah, melainkan membaca lokasi file dan akar penyebabnya.

## Poin Utama

- Baca baris pesan error utama dan nama file + nomor baris di stack trace.
- Bedakan error sintaks/tipe (TypeScript), error build, dan error runtime.
- Salin pesan error lengkap beserta konteks file saat meminta bantuan AI.

## Analogi Sederhana

Resi diagnostik bengkel yang menunjuk persis komponen mana yang bermasalah.

## Contoh Praktis

```text
TypeError: Cannot read properties of undefined (reading 'judul')
  at CourseCard (src/components/CourseCard.tsx:14:22)
```

## Ringkasan

Anda telah mempelajari kerangka dasar **Cara membaca error**. Gunakan konsep ini saat berdiskusi atau memeriksa hasil kode dari AI.

> **Contoh Prompt untuk AI:** "Ini pesan error lengkap dan potongan kode di baris 14. Jelaskan penyebabnya dan cara memperbaikinya."$md$, 4, 7, false) ON CONFLICT DO NOTHING;
INSERT INTO public.quizzes (id, module_id, judul, nilai_lulus) VALUES ('44444444-4444-4444-8444-000000000005', '22222222-2222-4222-8222-000000000005', 'Kuis Modul 5: Alat Developer', 70) ON CONFLICT DO NOTHING;
INSERT INTO public.questions (id, quiz_id, teks, pilihan, jawaban_benar, penjelasan, urutan) VALUES ('55555555-5555-4555-8555-000500000001', '44444444-4444-4444-8444-000000000005', 'Mengapa folder node_modules dimasukkan ke .gitignore?', '["Karena ukurannya besar dan dapat dipasang ulang dengan npm install dari package-lock.json","Karena Node.js melarangnya","Karena berisi password admin","Karena hanya dipakai di production"]'::jsonb, 0, 'Semua dependensi tercatat di package.json dan package-lock.json.', 1) ON CONFLICT DO NOTHING;
INSERT INTO public.questions (id, quiz_id, teks, pilihan, jawaban_benar, penjelasan, urutan) VALUES ('55555555-5555-4555-8555-000500000002', '44444444-4444-4444-8444-000000000005', 'Apa fungsi file package-lock.json?', '["Mengunci versi tepat seluruh dependensi agar konsisten di semua mesin","Menyimpan kode HTML beranda","Menggantikan file .env","Menjalankan tes otomatis"]'::jsonb, 0, 'Lockfile mencegah perbedaan perilaku akibat pembaruan versi minor/patch.', 2) ON CONFLICT DO NOTHING;
INSERT INTO public.questions (id, quiz_id, teks, pilihan, jawaban_benar, penjelasan, urutan) VALUES ('55555555-5555-4555-8555-000500000003', '44444444-4444-4444-8444-000000000005', 'Kapan sebaiknya membuat commit Git?', '["Setiap menyelesaikan satu bagian kecil yang teruji dengan pesan jelas","Hanya setahun sekali","Sebelum menulis kode apa pun tiap menit","Saat ada rahasia di .env"]'::jsonb, 0, 'Commit kecil memudahkan peninjauan dan rollback jika terjadi bug.', 3) ON CONFLICT DO NOTHING;
INSERT INTO public.questions (id, quiz_id, teks, pilihan, jawaban_benar, penjelasan, urutan) VALUES ('55555555-5555-4555-8555-000500000004', '44444444-4444-4444-8444-000000000005', 'Apa kegunaan branch dalam Git?', '["Mengerjakan fitur atau eksperimen terpisah tanpa mengganggu branch utama","Menghapus seluruh proyek","Mengganti nama domain Vercel","Menjalankan SQL seed"]'::jsonb, 0, 'Branch menjaga kode utama tetap stabil saat pengembangan berlangsung.', 4) ON CONFLICT DO NOTHING;
INSERT INTO public.questions (id, quiz_id, teks, pilihan, jawaban_benar, penjelasan, urutan) VALUES ('55555555-5555-4555-8555-000500000005', '44444444-4444-4444-8444-000000000005', 'Informasi apa yang paling penting dicari pertama kali pada stack trace error?', '["Pesan error utama serta nama file dan nomor baris tempat error terjadi","Tanggal rilis komputer","Warna tema editor","Jumlah total file di proyek"]'::jsonb, 0, 'Lokasi file dan baris mengarahkan langsung ke sumber masalah.', 5) ON CONFLICT DO NOTHING;
INSERT INTO public.questions (id, quiz_id, teks, pilihan, jawaban_benar, penjelasan, urutan) VALUES ('55555555-5555-4555-8555-000500000006', '44444444-4444-4444-8444-000000000005', 'Apa fungsi perintah ''npm run build'' sebelum deploy?', '["Memastikan kompilasi Next.js dan pengecekan TypeScript lulus untuk produksi","Menghapus database","Mengunggah kode ke GitHub","Membuat akun pengguna baru"]'::jsonb, 0, 'Build menangkap error tipe dan bundling yang mungkin terlewat saat pengembangan.', 6) ON CONFLICT DO NOTHING;
INSERT INTO public.questions (id, quiz_id, teks, pilihan, jawaban_benar, penjelasan, urutan) VALUES ('55555555-5555-4555-8555-000500000007', '44444444-4444-4444-8444-000000000005', 'Apa perbedaan Git dan GitHub?', '["Git adalah alat pencatat versi di lokal; GitHub adalah layanan hosting repositori Git secara online","Keduanya adalah bahasa pemrograman","GitHub hanya untuk CSS","Git membutuhkan koneksi internet untuk setiap commit"]'::jsonb, 0, 'Git berjalan lokal; GitHub menjadi tempat menyimpan dan berbagi repo remote.', 7) ON CONFLICT DO NOTHING;
INSERT INTO public.questions (id, quiz_id, teks, pilihan, jawaban_benar, penjelasan, urutan) VALUES ('55555555-5555-4555-8555-000500000008', '44444444-4444-4444-8444-000000000005', 'Bagaimana cara terbaik meminta AI memperbaiki bug dari terminal?', '["Menyertakan pesan error lengkap, perintah yang dijalankan, dan potongan kode terkait","Hanya menulis ''error tolong perbaiki''","Menghapus pesan error agar lebih singkat","Mengirim screenshot desktop penuh tanpa teks"]'::jsonb, 0, 'Konteks error yang tepat mengurangi tebakan AI.', 8) ON CONFLICT DO NOTHING;

-- Modul 6: 6. Bekerja dengan AI
INSERT INTO public.modules (id, course_id, judul, urutan) VALUES ('22222222-2222-4222-8222-000000000006', '11111111-1111-4111-8111-000000000001', '6. Bekerja dengan AI', 6) ON CONFLICT DO NOTHING;
INSERT INTO public.lessons (id, module_id, slug, judul, konten_md, urutan, estimasi_menit, pratinjau) VALUES ('33333333-3333-4333-8333-000600000001', '22222222-2222-4222-8222-000000000006', 'menulis-prompt-yang-jelas', 'Menulis prompt yang jelas', $md$## Tujuan Belajar

Menyusun instruksi spesifik agar AI menghasilkan kode sesuai kebutuhan tanpa melebar.

## Poin Utama

- Sebutkan tujuan, batasan, input/output, dan kriteria selesai.
- Hindari instruksi kabur seperti 'buatkan website keren'.
- Gunakan bahasa aktif dan sebutkan hal yang tidak boleh dilakukan.

## Analogi Sederhana

Memberi gambar kerja dan ukuran pasti kepada tukang, bukan sekadar meminta 'bangunkan rumah bagus'.

## Contoh Praktis

```text
Tujuan: Buat fungsi hitung skor kuis.
Input: daftar soal & jawaban pengguna.
Aturan: nilai bulat 0-100, lulus jika >= 70.
Output: { skor, lulus }.
```

## Ringkasan

Anda telah mempelajari kerangka dasar **Menulis prompt yang jelas**. Gunakan konsep ini saat berdiskusi atau memeriksa hasil kode dari AI.

> **Contoh Prompt untuk AI:** "Ubah ide fitur kasar ini menjadi prompt terstruktur dengan tujuan, batasan, dan kriteria penerimaan."$md$, 1, 6, false) ON CONFLICT DO NOTHING;
INSERT INTO public.lessons (id, module_id, slug, judul, konten_md, urutan, estimasi_menit, pratinjau) VALUES ('33333333-3333-4333-8333-000600000002', '22222222-2222-4222-8222-000000000006', 'memberi-konteks', 'Memberi konteks', $md$## Tujuan Belajar

Menyediakan informasi proyek yang relevan agar AI tidak menebak struktur atau teknologi.

## Poin Utama

- Sertakan tech stack, struktur folder, dan nama tabel/file terkait.
- Tunjukkan aturan kerja proyek (seperti PRD.md dan AGENTS.md).
- Konteks yang tepat mencegah AI memakai library atau versi yang keliru.

## Analogi Sederhana

Menunjukkan denah rumah saat ini sebelum meminta renovasi satu kamar.

## Contoh Praktis

```text
Konteks: Next.js 16 App Router, TypeScript strict, Zod, Supabase RLS.
File terkait: src/lib/validasi/kuis.ts
```

## Ringkasan

Anda telah mempelajari kerangka dasar **Memberi konteks**. Gunakan konsep ini saat berdiskusi atau memeriksa hasil kode dari AI.

> **Contoh Prompt untuk AI:** "Berdasarkan PRD.md dan skema tabel di 0001_initial_schema.sql, rancang rencana untuk fitur ini."$md$, 2, 6, false) ON CONFLICT DO NOTHING;
INSERT INTO public.lessons (id, module_id, slug, judul, konten_md, urutan, estimasi_menit, pratinjau) VALUES ('33333333-3333-4333-8333-000600000003', '22222222-2222-4222-8222-000000000006', 'menulis-spesifikasi-singkat', 'Menulis spesifikasi singkat', $md$## Tujuan Belajar

Menulis mini-PRD sebelum meminta AI menuliskan kode fitur baru.

## Poin Utama

- Spesifikasi singkat berisi: pengguna, alur utama, aturan validasi, dan kasus tepi.
- Minta AI membuat rencana tugas dulu sebelum menyentuh kode.
- Spesifikasi mencegah fitur bertambah liar di luar kebutuhan.

## Analogi Sederhana

Daftar belanja dan resep sebelum mulai memasak.

## Contoh Praktis

```markdown
## Fitur: Kirim Proyek
- Syarat: semua kuis lulus.
- Validasi: URL https valid via Zod.
- Akses: hanya pemilik yang bisa melihat riwayatnya.
```

## Ringkasan

Anda telah mempelajari kerangka dasar **Menulis spesifikasi singkat**. Gunakan konsep ini saat berdiskusi atau memeriksa hasil kode dari AI.

> **Contoh Prompt untuk AI:** "Buat rencana implementasi dan daftar tugas dari spesifikasi ini, lalu tunggu persetujuan saya."$md$, 3, 7, false) ON CONFLICT DO NOTHING;
INSERT INTO public.lessons (id, module_id, slug, judul, konten_md, urutan, estimasi_menit, pratinjau) VALUES ('33333333-3333-4333-8333-000600000004', '22222222-2222-4222-8222-000000000006', 'memecah-tugas', 'Memecah tugas', $md$## Tujuan Belajar

Membagi pekerjaan besar menjadi fase kecil yang mudah diuji satu per satu.

## Poin Utama

- Meminta satu aplikasi utuh dalam sekali prompt sering menghasilkan bug tersembunyi.
- Kerjakan bertahap: skema database -> validasi & logika -> tampilan -> tes.
- Uji setiap bagian hingga lulus sebelum lanjut ke bagian berikutnya.

## Analogi Sederhana

Membangun jembatan bagian demi bagian dan menguji kekuatannya di tiap tahap.

## Contoh Praktis

```text
Fase 1: DB & Auth -> Uji
Fase 2: Katalog & Belajar -> Uji
Fase 3: Kuis & Progres -> Uji
```

## Ringkasan

Anda telah mempelajari kerangka dasar **Memecah tugas**. Gunakan konsep ini saat berdiskusi atau memeriksa hasil kode dari AI.

> **Contoh Prompt untuk AI:** "Pecah fitur besar ini menjadi 4 sub-tugas kecil yang masing-masing bisa diuji mandiri."$md$, 4, 6, false) ON CONFLICT DO NOTHING;
INSERT INTO public.lessons (id, module_id, slug, judul, konten_md, urutan, estimasi_menit, pratinjau) VALUES ('33333333-3333-4333-8333-000600000005', '22222222-2222-4222-8222-000000000006', 'review-hasil-ai', 'Review hasil AI', $md$## Tujuan Belajar

Membaca dan memeriksa ulang kode buatan AI dari sisi logika, keamanan, dan kesesuaian.

## Poin Utama

- Jangan langsung menerima kode hanya karena tidak error saat dijalankan.
- Periksa: apakah rahasia aman di server, apakah input divalidasi Zod, apakah hak akses dicek?
- Jalankan lint, unit test, dan build setelah setiap perubahan.

## Analogi Sederhana

Menjadi editor yang memeriksa naskah sebelum dicetak meski penulisnya sangat cepat.

## Contoh Praktis

```text
Daftar periksa review:
[ ] Validasi Zod di server?
[ ] Cek auth & role?
[ ] Tidak ada kunci rahasia?
[ ] Tes dan build lulus?
```

## Ringkasan

Anda telah mempelajari kerangka dasar **Review hasil AI**. Gunakan konsep ini saat berdiskusi atau memeriksa hasil kode dari AI.

> **Contoh Prompt untuk AI:** "Lakukan audit keamanan dan kualitas terhadap perubahan yang baru saja Anda buat."$md$, 5, 7, false) ON CONFLICT DO NOTHING;
INSERT INTO public.lessons (id, module_id, slug, judul, konten_md, urutan, estimasi_menit, pratinjau) VALUES ('33333333-3333-4333-8333-000600000006', '22222222-2222-4222-8222-000000000006', 'debugging-dengan-ai', 'Debugging dengan AI', $md$## Tujuan Belajar

Menggunakan AI secara sistematis untuk menemukan akar masalah, bukan menebak acak.

## Poin Utama

- Jelaskan apa yang diharapkan vs apa yang sebenarnya terjadi.
- Sertakan langkah reproduksi, log error, dan apa yang sudah dicoba.
- Minta AI menjelaskan akar masalah sebelum mengubah kode.

## Analogi Sederhana

Menceritakan gejala spesifik ke dokter daripada sekadar bilang 'saya tidak enak badan'.

## Contoh Praktis

```text
Harapan: Skor 70 harus lulus.
Kenyataan: Skor 70 tertulis Belum Lulus.
Dugaan area: src/lib/layanan/kuis-utils.ts
```

## Ringkasan

Anda telah mempelajari kerangka dasar **Debugging dengan AI**. Gunakan konsep ini saat berdiskusi atau memeriksa hasil kode dari AI.

> **Contoh Prompt untuk AI:** "Temukan akar masalah bug ini, jelaskan penyebabnya, lalu tulis tes regresi agar tidak terulang."$md$, 6, 6, false) ON CONFLICT DO NOTHING;
INSERT INTO public.lessons (id, module_id, slug, judul, konten_md, urutan, estimasi_menit, pratinjau) VALUES ('33333333-3333-4333-8333-000600000007', '22222222-2222-4222-8222-000000000006', 'mengenali-halusinasi', 'Mengenali halusinasi', $md$## Tujuan Belajar

Mendeteksi saat AI mengarang nama fungsi, opsi config, atau hasil tes yang tidak ada.

## Poin Utama

- AI kadang menyebut nama paket, method, atau flag versi lama yang sudah berubah.
- Selalu verifikasi lewat dokumentasi resmi atau jalankan langsung di terminal.
- Waspadai klaim 'sudah diuji' jika perintah tes tidak benar-benar dijalankan.

## Analogi Sederhana

Asisten yang menjawab penuh percaya diri meski sebenarnya tidak yakin.

## Contoh Praktis

```text
Cek fakta:
1. Apakah file/simbol benar ada di repo?
2. Apakah versi Next.js/library mendukung API itu?
3. Apakah npm test benar-benar dijalankan?
```

## Ringkasan

Anda telah mempelajari kerangka dasar **Mengenali halusinasi**. Gunakan konsep ini saat berdiskusi atau memeriksa hasil kode dari AI.

> **Contoh Prompt untuk AI:** "Verifikasi apakah API ini benar tersedia di versi paket yang terpasang di node_modules saat ini."$md$, 7, 6, false) ON CONFLICT DO NOTHING;
INSERT INTO public.lessons (id, module_id, slug, judul, konten_md, urutan, estimasi_menit, pratinjau) VALUES ('33333333-3333-4333-8333-000600000008', '22222222-2222-4222-8222-000000000006', 'kapan-tidak-mempercayai-ai', 'Kapan tidak mempercayai AI', $md$## Tujuan Belajar

Mengetahui batas di mana keputusan manusia dan verifikasi nyata wajib diutamakan.

## Poin Utama

- Jangan pernah memberi izin buta untuk perintah yang menghapus data atau mengubah database produksi.
- Selalu tinjau sendiri kebijakan RLS, autentikasi, pembayaran, dan privasi data pengguna.
- Keputusan bisnis dan pengalaman pengguna akhir tetap menjadi tanggung jawab Anda.

## Analogi Sederhana

Autopilot membantu di perjalanan jauh, tetapi pilot tetap memegang kendali saat lepas landas dan mendarat.

## Contoh Praktis

```text
Wajib cek manusia:
- Migrasi & penghapusan data produksi
- Kebijakan RLS & hak akses admin
- Penanganan rahasia (.env)
- Pengujian langsung alur utama di browser
```

## Ringkasan

Anda telah mempelajari kerangka dasar **Kapan tidak mempercayai AI**. Gunakan konsep ini saat berdiskusi atau memeriksa hasil kode dari AI.

> **Contoh Prompt untuk AI:** "Rangkum bagian paling berisiko dari perubahan ini yang perlu saya tinjau manual sebelum rilis."$md$, 8, 6, false) ON CONFLICT DO NOTHING;
INSERT INTO public.quizzes (id, module_id, judul, nilai_lulus) VALUES ('44444444-4444-4444-8444-000000000006', '22222222-2222-4222-8222-000000000006', 'Kuis Modul 6: Bekerja dengan AI', 70) ON CONFLICT DO NOTHING;
INSERT INTO public.questions (id, quiz_id, teks, pilihan, jawaban_benar, penjelasan, urutan) VALUES ('55555555-5555-4555-8555-000600000001', '44444444-4444-4444-8444-000000000006', 'Mengapa proyek besar sebaiknya dipecah menjadi tugas-tugas kecil saat bekerja dengan AI?', '["Agar lebih mudah ditinjau, diuji per bagian, dan meminimalkan bug tersembunyi","Agar AI tidak bosan","Agar ukuran kode membengkak","Agar tidak perlu menjalankan tes"]'::jsonb, 0, 'Iterasi bertahap memudahkan deteksi kesalahan lebih awal.', 1) ON CONFLICT DO NOTHING;
INSERT INTO public.questions (id, quiz_id, teks, pilihan, jawaban_benar, penjelasan, urutan) VALUES ('55555555-5555-4555-8555-000600000002', '44444444-4444-4444-8444-000000000006', 'Apa elemen penting dalam prompt yang jelas?', '["Tujuan, konteks proyek, batasan, dan kriteria selesai yang terukur","Hanya satu kata perintah","Emoji sebanyak mungkin","Menghilangkan semua detail"]'::jsonb, 0, 'Instruksi spesifik menghasilkan output yang akurat dan sesuai ruang lingkup.', 2) ON CONFLICT DO NOTHING;
INSERT INTO public.questions (id, quiz_id, teks, pilihan, jawaban_benar, penjelasan, urutan) VALUES ('55555555-5555-4555-8555-000600000003', '44444444-4444-4444-8444-000000000006', 'Apa yang dimaksud dengan halusinasi AI dalam pemrograman?', '["AI mengarang nama fungsi, opsi konfigurasi, atau hasil yang sebenarnya tidak ada","AI mempercepat proses build","AI menjalankan linter","AI menghapus komentar lama"]'::jsonb, 0, 'Selalu verifikasi keberadaan API dan jalankan pengecekan nyata di terminal.', 3) ON CONFLICT DO NOTHING;
INSERT INTO public.questions (id, quiz_id, teks, pilihan, jawaban_benar, penjelasan, urutan) VALUES ('55555555-5555-4555-8555-000600000004', '44444444-4444-4444-8444-000000000006', 'Apa langkah pertama sebelum meminta AI menulis kode untuk fitur baru?', '["Menyusun spesifikasi singkat dan meminta rencana tugas untuk ditinjau","Langsung deploy ke produksi","Menghapus seluruh tes","Mematikan TypeScript strict"]'::jsonb, 0, 'Rencana di awal mencegah salah arah dan perubahan yang tidak perlu.', 4) ON CONFLICT DO NOTHING;
INSERT INTO public.questions (id, quiz_id, teks, pilihan, jawaban_benar, penjelasan, urutan) VALUES ('55555555-5555-4555-8555-000600000005', '44444444-4444-4444-8444-000000000006', 'Saat debugging bersama AI, informasi apa yang paling membantu?', '["Perilaku yang diharapkan, perilaku aktual, pesan error lengkap, dan langkah reproduksi","Hanya menulis ''kode ini rusak''","Mengganti nama semua file","Menghapus folder tests"]'::jsonb, 0, 'Data reproduksi dan error asli membantu AI menemukan akar penyebab dengan cepat.', 5) ON CONFLICT DO NOTHING;
INSERT INTO public.questions (id, quiz_id, teks, pilihan, jawaban_benar, penjelasan, urutan) VALUES ('55555555-5555-4555-8555-000600000006', '44444444-4444-4444-8444-000000000006', 'Kapan Anda TIDAK boleh langsung mempercayai output AI tanpa verifikasi manual?', '["Pada perubahan skema/data produksi, kebijakan hak akses RLS, penanganan rahasia, dan klaim lulus tes","Saat membaca dokumentasi","Saat memformat daftar belanja","Saat membuat contoh teks dummy"]'::jsonb, 0, 'Keamanan, data produksi, dan otorisasi wajib diverifikasi oleh pemilik sistem.', 6) ON CONFLICT DO NOTHING;
INSERT INTO public.questions (id, quiz_id, teks, pilihan, jawaban_benar, penjelasan, urutan) VALUES ('55555555-5555-4555-8555-000600000007', '44444444-4444-4444-8444-000000000006', 'Mengapa menyertakan versi framework (misal Next.js 16) penting dalam konteks prompt?', '["Karena API dan konvensi antarversi bisa berubah drastis","Agar file CSS lebih berwarna","Agar ukuran database mengecil","Agar password lebih pendek"]'::jsonb, 0, 'Banyak perubahan antarversi utama (seperti proxy.ts di Next.js 16) yang memengaruhi kode.', 7) ON CONFLICT DO NOTHING;
INSERT INTO public.questions (id, quiz_id, teks, pilihan, jawaban_benar, penjelasan, urutan) VALUES ('55555555-5555-4555-8555-000600000008', '44444444-4444-4444-8444-000000000006', 'Apa tanda review hasil AI yang baik sebelum melakukan commit?', '["Memeriksa logika, keamanan, validasi server, lalu memastikan lint, tes, dan build benar-benar lulus","Langsung commit tanpa membaca diff","Menonaktifkan ESLint","Menyimpan token di kode agar cepat"]'::jsonb, 0, 'Verifikasi otomatis dan manual menjaga kualitas basis kode.', 8) ON CONFLICT DO NOTHING;
