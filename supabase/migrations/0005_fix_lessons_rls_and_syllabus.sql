-- Fase 1/7 Fix: Perbaiki RLS lessons untuk anon (bebas error permission denied enrollments)
-- dan sediakan fungsi silabus aman tanpa konten_md untuk pengunjung publik.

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

