"use client";

import Link from "next/link";
import * as React from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  ClipboardCheck,
  Lock,
  Menu,
  X,
} from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import type { ModuleWithLessons } from "@/lib/layanan/kursus-utils";
import { calculateProgressPercentage } from "@/lib/layanan/progres-utils";

interface BelajarShellProps {
  courseSlug: string;
  courseTitle: string;
  currentLessonId: string;
  modules: ModuleWithLessons[];
  completedLessonIds?: string[];
  passedQuizIds?: string[];
  lockedModuleIds?: string[];
  isEnrolled: boolean;
  children: React.ReactNode;
}

export function BelajarShell({
  courseSlug,
  courseTitle,
  currentLessonId,
  modules,
  completedLessonIds = [],
  passedQuizIds = [],
  lockedModuleIds = [],
  isEnrolled,
  children,
}: BelajarShellProps) {
  const [sidebarOpen, setSidebarOpen] = React.useState(false);

  const completedSet = React.useMemo(
    () => new Set(completedLessonIds),
    [completedLessonIds]
  );
  const passedQuizSet = React.useMemo(
    () => new Set(passedQuizIds),
    [passedQuizIds]
  );
  const lockedModuleSet = React.useMemo(
    () => new Set(lockedModuleIds),
    [lockedModuleIds]
  );

  const totalLessons = React.useMemo(
    () => modules.reduce((sum, m) => sum + m.lessons.length, 0),
    [modules]
  );
  const progressPercent = calculateProgressPercentage(
    completedLessonIds.length,
    totalLessons
  );

  const sidebarContent = (
    <nav aria-label="Silabus kursus" className="space-y-6">
      <div className="space-y-3 border-b border-border pb-4">
        <Link
          href={`/kursus/${courseSlug}`}
          className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="size-3.5" />
          Silabus kursus
        </Link>
        <h2 className="text-sm font-semibold text-foreground">{courseTitle}</h2>

        {isEnrolled ? (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>
                {completedLessonIds.length} dari {totalLessons} selesai
              </span>
              <span
                className={`font-mono font-semibold ${
                  progressPercent === 100 ? "text-success" : "text-foreground"
                }`}
              >
                {progressPercent}%
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className={`h-full transition-all duration-300 ${
                  progressPercent === 100 ? "bg-success" : "bg-primary"
                }`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        ) : null}
      </div>

      <div className="space-y-5">
        {modules.map((mod) => {
          const isModuleLocked = lockedModuleSet.has(mod.id);
          const doneInModule = mod.lessons.filter((l) =>
            completedSet.has(l.id)
          ).length;

          return (
            <div key={mod.id} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 px-2">
                <p className="truncate text-xs font-semibold text-muted-foreground">
                  {mod.judul}
                </p>
                {isModuleLocked ? (
                  <Lock
                    aria-label="Modul terkunci"
                    className="size-3 shrink-0 text-muted-foreground"
                  />
                ) : isEnrolled && mod.lessons.length > 0 ? (
                  <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                    {doneInModule}/{mod.lessons.length}
                  </span>
                ) : null}
              </div>

              <ul className="space-y-0.5">
                {mod.lessons.map((lesson) => {
                  const isActive = lesson.id === currentLessonId;
                  const isDone = completedSet.has(lesson.id);
                  const canNavigate =
                    !isModuleLocked && (isEnrolled || lesson.pratinjau);

                  if (!canNavigate) {
                    return (
                      <li
                        key={lesson.id}
                        className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm text-muted-foreground/60"
                      >
                        <Lock className="size-3 shrink-0" />
                        <span className="truncate">{lesson.judul}</span>
                      </li>
                    );
                  }

                  return (
                    <li key={lesson.id}>
                      <Link
                        href={`/belajar/${courseSlug}/${lesson.slug}`}
                        onClick={() => setSidebarOpen(false)}
                        aria-current={isActive ? "page" : undefined}
                        className={`flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-sm transition-colors ${
                          isActive
                            ? "bg-accent font-medium text-primary"
                            : "text-foreground/85 hover:bg-muted/70 hover:text-foreground"
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          {isDone ? (
                            <CheckCircle2 className="size-3.5 shrink-0 text-success" />
                          ) : (
                            <Circle
                              className={`size-3 shrink-0 ${
                                isActive
                                  ? "fill-primary text-primary"
                                  : "text-muted-foreground/60"
                              }`}
                            />
                          )}
                          <span className="truncate">{lesson.judul}</span>
                        </span>
                        {lesson.pratinjau && !isEnrolled ? (
                          <Badge variant="outline" className="text-[10px]">
                            Pratinjau
                          </Badge>
                        ) : null}
                      </Link>
                    </li>
                  );
                })}

                {mod.quiz_id && isEnrolled && !isModuleLocked ? (
                  <li>
                    <Link
                      href={`/kuis/${mod.quiz_id}`}
                      onClick={() => setSidebarOpen(false)}
                      className="flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-sm text-foreground/85 transition-colors hover:bg-muted/70 hover:text-foreground"
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <ClipboardCheck
                          className={`size-3.5 shrink-0 ${
                            passedQuizSet.has(mod.quiz_id)
                              ? "text-success"
                              : "text-primary"
                          }`}
                        />
                        <span className="truncate">
                          {mod.quiz_judul ?? "Kuis Akhir Modul"}
                        </span>
                      </span>
                      {passedQuizSet.has(mod.quiz_id) ? (
                        <Badge variant="success" className="text-[10px]">
                          Lulus
                        </Badge>
                      ) : null}
                    </Link>
                  </li>
                ) : null}
              </ul>
            </div>
          );
        })}
      </div>

      {isEnrolled ? (
        <div className="border-t border-border pt-4">
          <Link
            href={`/proyek/${courseSlug}`}
            className="flex items-center justify-between rounded-md px-2 py-1.5 text-sm font-medium text-foreground hover:bg-muted"
          >
            <span>Proyek Akhir</span>
            <ChevronRight className="size-4 text-muted-foreground" />
          </Link>
        </div>
      ) : null}
    </nav>
  );

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              className="lg:hidden"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-expanded={sidebarOpen}
              aria-label={sidebarOpen ? "Tutup silabus" : "Buka silabus"}
            >
              {sidebarOpen ? (
                <X className="size-4" />
              ) : (
                <Menu className="size-4" />
              )}
            </Button>
            <Link
              href={isEnrolled ? "/dasbor" : "/"}
              className="flex items-center gap-2 truncate text-sm font-bold text-foreground hover:text-primary"
            >
              <span className="font-mono text-xs text-primary">&lt;/&gt;</span>
              <span>BelajarVibe</span>
            </Link>
            <span className="hidden text-muted-foreground sm:inline">/</span>
            <span className="hidden truncate text-sm text-muted-foreground sm:inline">
              {courseTitle}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link
              href={isEnrolled ? "/dasbor" : `/kursus/${courseSlug}`}
              className={buttonVariants({ variant: "ghost", size: "sm" })}
            >
              {isEnrolled ? "Dasbor" : "Daftar Kursus"}
            </Link>
          </div>
        </div>
      </header>

      {sidebarOpen ? (
        <div className="border-b border-border bg-sidebar p-4 lg:hidden">
          {sidebarContent}
        </div>
      ) : null}

      <div className="mx-auto flex max-w-7xl flex-col lg:flex-row">
        <aside className="hidden w-76 shrink-0 border-r border-border bg-sidebar p-5 lg:block">
          <div className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto pr-1">
            {sidebarContent}
          </div>
        </aside>

        <main className="min-w-0 flex-1 px-4 py-8 sm:px-10 lg:px-14 lg:py-12">
          {children}
        </main>
      </div>
    </div>
  );
}
