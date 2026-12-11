-- Fase 1: Kebijakan Row Level Security (RLS), hak akses tabel (GRANT), dan fungsi aman di server

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL FUNCTIONS IN SCHEMA public TO service_role;
GRANT SELECT ON public.courses, public.modules, public.lessons, public.quizzes TO anon, authenticated;
GRANT SELECT, UPDATE ON public.profiles TO authenticated;
GRANT SELECT, INSERT ON public.enrollments TO authenticated;
GRANT SELECT, INSERT ON public.lesson_progress TO authenticated;
GRANT SELECT ON public.quiz_attempts TO authenticated;
GRANT SELECT, INSERT ON public.submissions TO authenticated;
GRANT SELECT ON public.certificates TO authenticated;
REVOKE ALL ON public.questions FROM anon, authenticated;

-- Helper pemeriksa peran admin (SECURITY DEFINER agar bebas rekursi RLS pada profiles)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
  );
$$;

-- Helper pemeriksa pendaftaran modul (SECURITY DEFINER agar anon tidak memicu permission denied pada enrollments)
CREATE OR REPLACE FUNCTION public.is_enrolled_in_module(p_module_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT CASE
    WHEN auth.uid() IS NULL THEN false
    ELSE EXISTS (
      SELECT 1
      FROM public.modules m
      JOIN public.enrollments e ON e.course_id = m.course_id
      WHERE m.id = p_module_id
        AND e.user_id = auth.uid()
    )
  END;
$$;

REVOKE ALL ON FUNCTION public.is_enrolled_in_module(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_enrolled_in_module(uuid) TO anon, authenticated;

-- Aktifkan RLS di seluruh tabel
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lesson_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;

-- 1. profiles: baca milik sendiri / admin; ubah nama sendiri (bukan role) / admin
DROP POLICY IF EXISTS "profiles_select_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_select_own_or_admin"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "profiles_update_own_name_or_admin" ON public.profiles;
CREATE POLICY "profiles_update_own_name_or_admin"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (id = auth.uid() OR public.is_admin())
  WITH CHECK (
    public.is_admin()
    OR (
      id = auth.uid()
      AND role = (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid())
    )
  );

-- 2. courses: publik/pelajar baca bila terbit; admin kelola semua
DROP POLICY IF EXISTS "courses_select_published_or_admin" ON public.courses;
CREATE POLICY "courses_select_published_or_admin"
  ON public.courses FOR SELECT
  TO anon, authenticated
  USING (status = 'terbit' OR public.is_admin());

DROP POLICY IF EXISTS "courses_admin_insert" ON public.courses;
CREATE POLICY "courses_admin_insert"
  ON public.courses FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "courses_admin_update" ON public.courses;
CREATE POLICY "courses_admin_update"
  ON public.courses FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "courses_admin_delete" ON public.courses;
CREATE POLICY "courses_admin_delete"
  ON public.courses FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 3. modules: publik/pelajar baca bila kursus terbit; admin kelola semua
DROP POLICY IF EXISTS "modules_select_published_or_admin" ON public.modules;
CREATE POLICY "modules_select_published_or_admin"
  ON public.modules FOR SELECT
  TO anon, authenticated
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.courses c
      WHERE c.id = modules.course_id
        AND c.status = 'terbit'
    )
  );

DROP POLICY IF EXISTS "modules_admin_insert" ON public.modules;
CREATE POLICY "modules_admin_insert"
  ON public.modules FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "modules_admin_update" ON public.modules;
CREATE POLICY "modules_admin_update"
  ON public.modules FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "modules_admin_delete" ON public.modules;
CREATE POLICY "modules_admin_delete"
  ON public.modules FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 4. lessons: publik hanya materi pratinjau pada kursus terbit; pelajar terdaftar atau pratinjau; admin semua
DROP POLICY IF EXISTS "lessons_select_enrolled_preview_or_admin" ON public.lessons;
CREATE POLICY "lessons_select_enrolled_preview_or_admin"
  ON public.lessons FOR SELECT
  TO anon, authenticated
  USING (
    public.is_admin()
    OR (
      EXISTS (
        SELECT 1
        FROM public.modules m
        JOIN public.courses c ON c.id = m.course_id
        WHERE m.id = lessons.module_id
          AND c.status = 'terbit'
      )
      AND (
        lessons.pratinjau = true
        OR public.is_enrolled_in_module(lessons.module_id)
      )
    )
  );

DROP POLICY IF EXISTS "lessons_admin_insert" ON public.lessons;
CREATE POLICY "lessons_admin_insert"
  ON public.lessons FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "lessons_admin_update" ON public.lessons;
CREATE POLICY "lessons_admin_update"
  ON public.lessons FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "lessons_admin_delete" ON public.lessons;
CREATE POLICY "lessons_admin_delete"
  ON public.lessons FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 5. quizzes: baca bila kursus terbit; admin semua
DROP POLICY IF EXISTS "quizzes_select_published_or_admin" ON public.quizzes;
CREATE POLICY "quizzes_select_published_or_admin"
  ON public.quizzes FOR SELECT
  TO anon, authenticated
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1
      FROM public.modules m
      JOIN public.courses c ON c.id = m.course_id
      WHERE m.id = quizzes.module_id
        AND c.status = 'terbit'
    )
  );

DROP POLICY IF EXISTS "quizzes_admin_insert" ON public.quizzes;
CREATE POLICY "quizzes_admin_insert"
  ON public.quizzes FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "quizzes_admin_update" ON public.quizzes;
CREATE POLICY "quizzes_admin_update"
  ON public.quizzes FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "quizzes_admin_delete" ON public.quizzes;
CREATE POLICY "quizzes_admin_delete"
  ON public.quizzes FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 6. questions: TIDAK ada akses baca langsung untuk pelajar/publik; hanya admin
DROP POLICY IF EXISTS "questions_admin_all" ON public.questions;
CREATE POLICY "questions_admin_all"
  ON public.questions FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 7. enrollments: pelajar baca & daftar milik sendiri pada kursus terbit; admin baca semua
DROP POLICY IF EXISTS "enrollments_select_own_or_admin" ON public.enrollments;
CREATE POLICY "enrollments_select_own_or_admin"
  ON public.enrollments FOR SELECT
  TO authenticated
  USING (user_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "enrollments_insert_own_published" ON public.enrollments;
CREATE POLICY "enrollments_insert_own_published"
  ON public.enrollments FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_admin()
    OR (
      user_id = auth.uid()
      AND EXISTS (
        SELECT 1 FROM public.courses c
        WHERE c.id = enrollments.course_id
          AND c.status = 'terbit'
      )
    )
  );

DROP POLICY IF EXISTS "enrollments_admin_delete" ON public.enrollments;
CREATE POLICY "enrollments_admin_delete"
  ON public.enrollments FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 8. lesson_progress: pelajar baca & catat progres milik sendiri jika terdaftar; admin baca semua
DROP POLICY IF EXISTS "lesson_progress_select_own_or_admin" ON public.lesson_progress;
CREATE POLICY "lesson_progress_select_own_or_admin"
  ON public.lesson_progress FOR SELECT
  TO authenticated
  USING (user_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "lesson_progress_insert_own_enrolled" ON public.lesson_progress;
CREATE POLICY "lesson_progress_insert_own_enrolled"
  ON public.lesson_progress FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_admin()
    OR (
      user_id = auth.uid()
      AND EXISTS (
        SELECT 1
        FROM public.lessons l
        JOIN public.modules m ON m.id = l.module_id
        JOIN public.enrollments e ON e.course_id = m.course_id
        WHERE l.id = lesson_progress.lesson_id
          AND e.user_id = auth.uid()
      )
    )
  );

-- 9. quiz_attempts: pelajar baca milik sendiri; penulisan skor hanya oleh admin/server
DROP POLICY IF EXISTS "quiz_attempts_select_own_or_admin" ON public.quiz_attempts;
CREATE POLICY "quiz_attempts_select_own_or_admin"
  ON public.quiz_attempts FOR SELECT
  TO authenticated
  USING (user_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "quiz_attempts_admin_insert" ON public.quiz_attempts;
CREATE POLICY "quiz_attempts_admin_insert"
  ON public.quiz_attempts FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

-- 10. submissions: pelajar baca & kirim milik sendiri (status harus menunggu, tanpa ulasan); admin kelola semua
DROP POLICY IF EXISTS "submissions_select_own_or_admin" ON public.submissions;
CREATE POLICY "submissions_select_own_or_admin"
  ON public.submissions FOR SELECT
  TO authenticated
  USING (user_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "submissions_insert_own" ON public.submissions;
CREATE POLICY "submissions_insert_own"
  ON public.submissions FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_admin()
    OR (
      user_id = auth.uid()
      AND status = 'menunggu'
      AND ulasan = ''
      AND reviewer_id IS NULL
      AND EXISTS (
        SELECT 1 FROM public.enrollments e
        WHERE e.course_id = submissions.course_id
          AND e.user_id = auth.uid()
      )
    )
  );

DROP POLICY IF EXISTS "submissions_admin_update" ON public.submissions;
CREATE POLICY "submissions_admin_update"
  ON public.submissions FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 11. certificates: pelajar baca milik sendiri; admin semua; publik lewat RPC verify_certificate
DROP POLICY IF EXISTS "certificates_select_own_or_admin" ON public.certificates;
CREATE POLICY "certificates_select_own_or_admin"
  ON public.certificates FOR SELECT
  TO authenticated
  USING (user_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "certificates_admin_all" ON public.certificates;
CREATE POLICY "certificates_admin_all"
  ON public.certificates FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Fungsi server untuk mengambil soal kuis TANPA kunci jawaban (jawaban_benar & penjelasan)
CREATE OR REPLACE FUNCTION public.get_quiz_questions(p_quiz_id uuid)
RETURNS TABLE (
  id uuid,
  quiz_id uuid,
  teks text,
  pilihan jsonb,
  urutan integer
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT q.id, q.quiz_id, q.teks, q.pilihan, q.urutan
  FROM public.questions q
  JOIN public.quizzes z ON z.id = q.quiz_id
  JOIN public.modules m ON m.id = z.module_id
  JOIN public.courses c ON c.id = m.course_id
  WHERE q.quiz_id = p_quiz_id
    AND (
      public.is_admin()
      OR (
        c.status = 'terbit'
        AND EXISTS (
          SELECT 1 FROM public.enrollments e
          WHERE e.course_id = c.id
            AND e.user_id = auth.uid()
        )
      )
    )
  ORDER BY q.urutan ASC;
$$;

REVOKE ALL ON FUNCTION public.get_quiz_questions(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_quiz_questions(uuid) TO authenticated;

-- Fungsi verifikasi sertifikat publik: hanya mengembalikan nama pelajar, judul kursus, dan tanggal terbit
CREATE OR REPLACE FUNCTION public.verify_certificate(p_kode text)
RETURNS TABLE (
  nama text,
  kursus text,
  terbit_at timestamptz
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    p.nama,
    COALESCE(NULLIF(cert.kursus_judul, ''), c.judul, 'Kursus BelajarVibe') AS kursus,
    cert.terbit_at
  FROM public.certificates cert
  JOIN public.profiles p ON p.id = cert.user_id
  LEFT JOIN public.courses c ON c.id = cert.course_id
  WHERE cert.kode = trim(p_kode)
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.verify_certificate(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.verify_certificate(text) TO anon, authenticated;

-- Fungsi publik untuk membaca daftar silabus (tanpa konten_md) pada kursus terbit
CREATE OR REPLACE FUNCTION public.get_course_syllabus(p_course_id uuid)
RETURNS TABLE (
  id uuid,
  module_id uuid,
  slug text,
  judul text,
  urutan integer,
  estimasi_menit integer,
  pratinjau boolean
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    l.id,
    l.module_id,
    l.slug,
    l.judul,
    l.urutan,
    l.estimasi_menit,
    l.pratinjau
  FROM public.lessons l
  JOIN public.modules m ON m.id = l.module_id
  JOIN public.courses c ON c.id = m.course_id
  WHERE c.id = p_course_id
    AND (c.status = 'terbit' OR public.is_admin())
  ORDER BY m.urutan ASC, l.urutan ASC;
$$;

REVOKE ALL ON FUNCTION public.get_course_syllabus(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_course_syllabus(uuid) TO anon, authenticated;

