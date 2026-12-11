export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type UserRole = "pelajar" | "admin";
export type CourseLevel = "Pemula" | "Menengah";
export type CourseStatus = "draf" | "terbit";
export type SubmissionStatus = "menunggu" | "diterima" | "perlu_revisi";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          nama: string;
          role: UserRole;
          created_at: string;
        };
        Insert: {
          id: string;
          nama: string;
          role?: UserRole;
          created_at?: string;
        };
        Update: {
          id?: string;
          nama?: string;
          role?: UserRole;
          created_at?: string;
        };
        Relationships: [];
      };
      courses: {
        Row: {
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
          created_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          judul: string;
          deskripsi: string;
          level: CourseLevel;
          estimasi_jam?: number;
          apa_dipelajari?: string;
          prasyarat?: string;
          status?: CourseStatus;
          modul_berurutan?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          slug?: string;
          judul?: string;
          deskripsi?: string;
          level?: CourseLevel;
          estimasi_jam?: number;
          apa_dipelajari?: string;
          prasyarat?: string;
          status?: CourseStatus;
          modul_berurutan?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      modules: {
        Row: {
          id: string;
          course_id: string;
          judul: string;
          urutan: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          course_id: string;
          judul: string;
          urutan: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          course_id?: string;
          judul?: string;
          urutan?: number;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "modules_course_id_fkey";
            columns: ["course_id"];
            isOneToOne: false;
            referencedRelation: "courses";
            referencedColumns: ["id"];
          },
        ];
      };
      lessons: {
        Row: {
          id: string;
          module_id: string;
          slug: string;
          judul: string;
          konten_md: string;
          urutan: number;
          estimasi_menit: number;
          pratinjau: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          module_id: string;
          slug: string;
          judul: string;
          konten_md?: string;
          urutan: number;
          estimasi_menit?: number;
          pratinjau?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          module_id?: string;
          slug?: string;
          judul?: string;
          konten_md?: string;
          urutan?: number;
          estimasi_menit?: number;
          pratinjau?: boolean;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "lessons_module_id_fkey";
            columns: ["module_id"];
            isOneToOne: false;
            referencedRelation: "modules";
            referencedColumns: ["id"];
          },
        ];
      };
      quizzes: {
        Row: {
          id: string;
          module_id: string;
          judul: string;
          nilai_lulus: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          module_id: string;
          judul: string;
          nilai_lulus?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          module_id?: string;
          judul?: string;
          nilai_lulus?: number;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "quizzes_module_id_fkey";
            columns: ["module_id"];
            isOneToOne: true;
            referencedRelation: "modules";
            referencedColumns: ["id"];
          },
        ];
      };
      questions: {
        Row: {
          id: string;
          quiz_id: string;
          teks: string;
          pilihan: string[];
          jawaban_benar: number;
          penjelasan: string;
          urutan: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          quiz_id: string;
          teks: string;
          pilihan: string[];
          jawaban_benar: number;
          penjelasan?: string;
          urutan: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          quiz_id?: string;
          teks?: string;
          pilihan?: string[];
          jawaban_benar?: number;
          penjelasan?: string;
          urutan?: number;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "questions_quiz_id_fkey";
            columns: ["quiz_id"];
            isOneToOne: false;
            referencedRelation: "quizzes";
            referencedColumns: ["id"];
          },
        ];
      };
      enrollments: {
        Row: {
          id: string;
          user_id: string;
          course_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          course_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          course_id?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "enrollments_course_id_fkey";
            columns: ["course_id"];
            isOneToOne: false;
            referencedRelation: "courses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "enrollments_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      lesson_progress: {
        Row: {
          id: string;
          user_id: string;
          lesson_id: string;
          selesai_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          lesson_id: string;
          selesai_at?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          lesson_id?: string;
          selesai_at?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "lesson_progress_lesson_id_fkey";
            columns: ["lesson_id"];
            isOneToOne: false;
            referencedRelation: "lessons";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "lesson_progress_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      quiz_attempts: {
        Row: {
          id: string;
          user_id: string;
          quiz_id: string;
          skor: number;
          lulus: boolean;
          jawaban: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          quiz_id: string;
          skor: number;
          lulus: boolean;
          jawaban?: Json;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          quiz_id?: string;
          skor?: number;
          lulus?: boolean;
          jawaban?: Json;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "quiz_attempts_quiz_id_fkey";
            columns: ["quiz_id"];
            isOneToOne: false;
            referencedRelation: "quizzes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "quiz_attempts_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      submissions: {
        Row: {
          id: string;
          user_id: string;
          course_id: string;
          tautan_repo: string;
          tautan_demo: string;
          catatan: string;
          status: SubmissionStatus;
          ulasan: string;
          reviewer_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          course_id: string;
          tautan_repo: string;
          tautan_demo: string;
          catatan?: string;
          status?: SubmissionStatus;
          ulasan?: string;
          reviewer_id?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          course_id?: string;
          tautan_repo?: string;
          tautan_demo?: string;
          catatan?: string;
          status?: SubmissionStatus;
          ulasan?: string;
          reviewer_id?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "submissions_course_id_fkey";
            columns: ["course_id"];
            isOneToOne: false;
            referencedRelation: "courses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "submissions_reviewer_id_fkey";
            columns: ["reviewer_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "submissions_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      certificates: {
        Row: {
          id: string;
          user_id: string;
          course_id: string | null;
          kursus_judul: string;
          kode: string;
          terbit_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          course_id?: string | null;
          kursus_judul?: string;
          kode: string;
          terbit_at?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          course_id?: string | null;
          kursus_judul?: string;
          kode?: string;
          terbit_at?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "certificates_course_id_fkey";
            columns: ["course_id"];
            isOneToOne: false;
            referencedRelation: "courses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "certificates_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: {
      is_admin: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
      is_enrolled_in_module: {
        Args: { p_module_id: string };
        Returns: boolean;
      };
      get_course_syllabus: {
        Args: { p_course_id: string };
        Returns: {
          id: string;
          module_id: string;
          slug: string;
          judul: string;
          urutan: number;
          estimasi_menit: number;
          pratinjau: boolean;
        }[];
      };
      get_quiz_questions: {
        Args: { p_quiz_id: string };
        Returns: {
          id: string;
          quiz_id: string;
          teks: string;
          pilihan: string[];
          urutan: number;
        }[];
      };
      verify_certificate: {
        Args: { p_kode: string };
        Returns: {
          nama: string;
          kursus: string;
          terbit_at: string;
        }[];
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}

