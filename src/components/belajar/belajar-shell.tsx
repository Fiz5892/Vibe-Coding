"use client";

import Link from "next/link";
import * as React from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  ClipboardCheck,
  Code2,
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
    <nav aria-label="Silabus kursus" className="space-y-5">
      <div className="space-y-3 rounded-xl border border-border bg-card p-3.5 shadow-2xs">
        <Link
          href={`/kursus/${courseSlug}`}
          className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-primary"
        >
          <ChevronLeft className="size-3.5" />
          Detail kursus
        </Link>
        <h2 className="text-sm font-semibold text-foreground">{courseTitle}</h2>

        {isEnrolled ? (
          <div className="space-y-1.5 pt-1">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">
                {completedLessonIds.length} / {totalLessons} materi
              </span>
              <span
                className={`font-semibold ${
                  progressPercent === 100 ? "text-success" : "text-primary"
                }`}
              >
                {progressPercent}%
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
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
        {modules.map((mod, modIdx) => {
          const isModuleLocked = lockedModuleSet.has(mod.id);
          const doneInModule = mod.lessons.filter((l) =>
            completedSet.has(l.id)
          ).length;

          return (
            <div key={mod.id} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 px-1">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="flex size-5 shrink-0 items-center justify-center rounded bg-muted font-mono text-[11px] font-semibold text-muted-foreground">
                    {String(modIdx + 1).padStart(2, "0")}
                  </span>
                  <p className="truncate text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    {mod.judul}
                  </p>
                </div>
                {isModuleLocked ? (
                  <Lock
                    aria-label="Modul terkunci"
                    className="size-3.5 shrink-0 text-muted-foreground"
                  />
                ) : isEnrolled && mod.lessons.length > 0 ? (
                  <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                    {doneInModule}/{mod.lessons.length}
                  </span>
                ) : null}
              </div>

              <ul className="space-y-1">
                {mod.lessons.map((lesson) => {
                  const isActive = lesson.id === currentLessonId;
                  const isDone = completedSet.has(lesson.id);
                  const canNavigate =
                    !isModuleLocked && (isEnrolled || lesson.pratinjau);

                  if (!canNavigate) {
                    return (
                      <li
                        key={lesson.id}
                        className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm text-muted-foreground/65"
                      >
                        <Lock className="size-3.5 shrink-0" />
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
                        className={`flex items-center justify-between gap-2 rounded-lg border-l-2 px-2.5 py-2 text-sm transition-colors ${
                          isActive
                            ? "border-primary bg-primary/10 font-medium text-primary"
                            : "border-transparent text-foreground/90 hover:bg-muted"
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          {isDone ? (
                            <CheckCircle2 className="size-4 shrink-0 text-success" />
                          ) : (
                            <Circle
                              className={`size-3.5 shrink-0 ${
                                isActive
                                  ? "text-primary"
                                  : "text-muted-foreground"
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
                      className="flex items-center justify-between gap-2 rounded-lg border-l-2 border-transparent px-2.5 py-2 text-sm text-foreground transition-colors hover:bg-muted"
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <ClipboardCheck
                          className={`size-4 shrink-0 ${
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
            className={buttonVariants({
              variant: "outline",
              size: "sm",
              className: "w-full justify-between",
            })}
          >
            <span>Proyek Akhir</span>
            <ChevronRight className="size-4" />
          </Link>
        </div>
      ) : null}
    </nav>
  );

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-border/80 bg-background/95 backdrop-blur-md">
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
              className="flex items-center gap-2 truncate text-sm font-semibold text-foreground hover:text-primary"
            >
              <span className="flex size-6 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <Code2 className="size-3.5" />
              </span>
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
        <div className="border-b border-border bg-muted/30 p-4 lg:hidden">
          {sidebarContent}
        </div>
      ) : null}

      <div className="mx-auto flex max-w-7xl flex-col lg:flex-row">
        <aside className="hidden w-80 shrink-0 border-r border-border/80 bg-sidebar/60 p-5 lg:block">
          <div className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto pr-1">
            {sidebarContent}
          </div>
        </aside>

        <main className="min-w-0 flex-1 px-4 py-8 sm:px-8 lg:px-14 lg:py-10">
          {children}
        </main>
      </div>
    </div>
  );
}
