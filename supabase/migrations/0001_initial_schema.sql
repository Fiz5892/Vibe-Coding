-- Fase 1: Skema awal database BelajarVibe (Bagian 9 PRD)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. profiles
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nama text NOT NULL CHECK (char_length(trim(nama)) >= 1),
  role text NOT NULL DEFAULT 'pelajar' CHECK (role IN ('pelajar', 'admin')),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 2. courses
CREATE TABLE IF NOT EXISTS public.courses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  judul text NOT NULL,
  deskripsi text NOT NULL,
  level text NOT NULL CHECK (level IN ('Pemula', 'Menengah')),
  estimasi_jam integer NOT NULL DEFAULT 1 CHECK (estimasi_jam > 0),
  apa_dipelajari text NOT NULL DEFAULT '',
  prasyarat text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'draf' CHECK (status IN ('draf', 'terbit')),
  modul_berurutan boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 3. modules
CREATE TABLE IF NOT EXISTS public.modules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  judul text NOT NULL,
  urutan integer NOT NULL CHECK (urutan > 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT modules_course_urutan_unique UNIQUE (course_id, urutan)
);

-- 4. lessons
CREATE TABLE IF NOT EXISTS public.lessons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  module_id uuid NOT NULL REFERENCES public.modules(id) ON DELETE CASCADE,
  slug text NOT NULL,
  judul text NOT NULL,
  konten_md text NOT NULL DEFAULT '',
  urutan integer NOT NULL CHECK (urutan > 0),
  estimasi_menit integer NOT NULL DEFAULT 5 CHECK (estimasi_menit > 0),
  pratinjau boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT lessons_module_slug_unique UNIQUE (module_id, slug)
);

-- 5. quizzes
CREATE TABLE IF NOT EXISTS public.quizzes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  module_id uuid NOT NULL UNIQUE REFERENCES public.modules(id) ON DELETE CASCADE,
  judul text NOT NULL,
  nilai_lulus integer NOT NULL DEFAULT 70 CHECK (nilai_lulus BETWEEN 1 AND 100),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 6. questions
CREATE TABLE IF NOT EXISTS public.questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_id uuid NOT NULL REFERENCES public.quizzes(id) ON DELETE CASCADE,
  teks text NOT NULL,
  pilihan jsonb NOT NULL CHECK (jsonb_typeof(pilihan) = 'array' AND jsonb_array_length(pilihan) >= 2),
  jawaban_benar integer NOT NULL CHECK (jawaban_benar >= 0),
  penjelasan text NOT NULL DEFAULT '',
  urutan integer NOT NULL CHECK (urutan > 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 7. enrollments
CREATE TABLE IF NOT EXISTS public.enrollments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  course_id uuid NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT enrollments_user_course_unique UNIQUE (user_id, course_id)
);

-- 8. lesson_progress
CREATE TABLE IF NOT EXISTS public.lesson_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  lesson_id uuid NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
  selesai_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT lesson_progress_user_lesson_unique UNIQUE (user_id, lesson_id)
);

-- 9. quiz_attempts
CREATE TABLE IF NOT EXISTS public.quiz_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  quiz_id uuid NOT NULL REFERENCES public.quizzes(id) ON DELETE CASCADE,
  skor integer NOT NULL CHECK (skor BETWEEN 0 AND 100),
  lulus boolean NOT NULL,
  jawaban jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 10. submissions
CREATE TABLE IF NOT EXISTS public.submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  course_id uuid NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  tautan_repo text NOT NULL,
  tautan_demo text NOT NULL,
  catatan text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'menunggu' CHECK (status IN ('menunggu', 'diterima', 'perlu_revisi')),
  ulasan text NOT NULL DEFAULT '',
  reviewer_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 11. certificates (course_id ON DELETE SET NULL + kursus_judul agar penghapusan kursus tidak menghapus sertifikat terbit)
CREATE TABLE IF NOT EXISTS public.certificates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  course_id uuid REFERENCES public.courses(id) ON DELETE SET NULL,
  kursus_judul text NOT NULL DEFAULT '',
  kode text NOT NULL UNIQUE,
  terbit_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT certificates_user_course_unique UNIQUE (user_id, course_id)
);

-- Indeks wajib (Bagian 9 PRD)
CREATE INDEX IF NOT EXISTS idx_enrollments_user_id ON public.enrollments (user_id);
CREATE INDEX IF NOT EXISTS idx_lesson_progress_user_id ON public.lesson_progress (user_id);
CREATE INDEX IF NOT EXISTS idx_lessons_module_urutan ON public.lessons (module_id, urutan);
CREATE INDEX IF NOT EXISTS idx_modules_course_urutan ON public.modules (course_id, urutan);
CREATE INDEX IF NOT EXISTS idx_certificates_kode ON public.certificates (kode);
CREATE INDEX IF NOT EXISTS idx_questions_quiz_urutan ON public.questions (quiz_id, urutan);
CREATE INDEX IF NOT EXISTS idx_quiz_attempts_user_quiz ON public.quiz_attempts (user_id, quiz_id);
CREATE INDEX IF NOT EXISTS idx_submissions_user_course ON public.submissions (user_id, course_id);

-- Trigger pembuatan profil otomatis saat pengguna baru mendaftar di auth.users
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_nama text;
BEGIN
  v_nama := COALESCE(
    NULLIF(trim(NEW.raw_user_meta_data ->> 'nama'), ''),
    NULLIF(split_part(COALESCE(NEW.email, ''), '@', 1), ''),
    'Pelajar'
  );

  INSERT INTO public.profiles (id, nama, role)
  VALUES (NEW.id, v_nama, 'pelajar')
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

