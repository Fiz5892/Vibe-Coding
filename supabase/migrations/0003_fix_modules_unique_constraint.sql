-- Perbaikan constraint unik pada modules agar mendukung klausa ON CONFLICT di PostgreSQL
ALTER TABLE public.modules
  DROP CONSTRAINT IF EXISTS modules_course_urutan_unique;

ALTER TABLE public.modules
  ADD CONSTRAINT modules_course_urutan_unique UNIQUE (course_id, urutan);

