-- Fase 1/7 Fix: Berikan hak akses level tabel (GRANT) untuk anon, authenticated, dan service_role
-- Catatan: Dalam PostgreSQL, kebijakan RLS (CREATE POLICY) tetap memerlukan GRANT eksplisit pada schema & tabel.

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL FUNCTIONS IN SCHEMA public TO service_role;

ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT ALL PRIVILEGES ON TABLES TO service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT ALL PRIVILEGES ON SEQUENCES TO service_role;

-- Hak baca publik & pelajar (tetap disaring oleh RLS status='terbit' / pratinjau=true)
GRANT SELECT ON public.courses, public.modules, public.lessons, public.quizzes TO anon, authenticated;

-- Hak pengguna terautentikasi (tetap disaring oleh RLS user_id = auth.uid())
GRANT SELECT, UPDATE ON public.profiles TO authenticated;
GRANT SELECT, INSERT ON public.enrollments TO authenticated;
GRANT SELECT, INSERT ON public.lesson_progress TO authenticated;
GRANT SELECT ON public.quiz_attempts TO authenticated;
GRANT SELECT, INSERT ON public.submissions TO authenticated;
GRANT SELECT ON public.certificates TO authenticated;

-- Kunci jawaban soal kuis tidak boleh diakses langsung oleh anon/pelajar (hanya lewat RPC get_quiz_questions atau service_role)
REVOKE ALL ON public.questions FROM anon, authenticated;

