# AGENTS.md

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


<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
