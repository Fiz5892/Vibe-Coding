"use client";

import Link from "next/link";
import * as React from "react";
import {
  ArrowLeft,
  Check,
  ChevronRight,
  ClipboardCheck,
  Lock,
  Menu,
  PanelRightClose,
  PanelRightOpen,
  Play,
  X,
} from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import type { ModuleWithLessons } from "@/lib/layanan/kursus-utils";
import {
  calculateModuleProgress,
  calculateProgressPercentage,
} from "@/lib/layanan/progres-utils";

interface BelajarShellProps {
  courseSlug: string;
  courseTitle: string;
  currentModuleTitle?: string;
  currentLessonId: string;
  modules: ModuleWithLessons[];
  completedLessonIds?: string[];
  passedQuizIds?: string[];
  lockedModuleIds?: string[];
  lockedLessonIds?: string[];
  lockedQuizIds?: string[];
  isEnrolled: boolean;
  bottomBar?: React.ReactNode;
  children: React.ReactNode;
}

export function BelajarShell({
  courseSlug,
  courseTitle,
  currentModuleTitle,
  currentLessonId,
  modules,
  completedLessonIds = [],
  passedQuizIds = [],
  lockedModuleIds = [],
  lockedLessonIds = [],
  lockedQuizIds = [],
  isEnrolled,
  bottomBar,
  children,
}: BelajarShellProps) {
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const [focusMode, setFocusMode] = React.useState(false);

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
  const lockedLessonSet = React.useMemo(
    () => new Set(lockedLessonIds),
    [lockedLessonIds]
  );
  const lockedQuizSet = React.useMemo(
    () => new Set(lockedQuizIds),
    [lockedQuizIds]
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
    <nav aria-label="Daftar modul" className="space-y-5">
      <div className="space-y-3 border-b border-border pb-4">
        <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
          Daftar Modul
        </p>

        {isEnrolled ? (
          <div className="space-y-1.5">
            <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
              <div
                className={`h-full transition-all duration-300 ${
                  progressPercent === 100 ? "bg-success" : "bg-primary"
                }`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{progressPercent}% Selesai</span>
              <span className="font-mono">
                {completedLessonIds.length}/{totalLessons}
              </span>
            </div>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">{courseTitle}</p>
        )}
      </div>

      <div className="space-y-5">
        {modules.map((mod) => {
          const isModuleLocked = lockedModuleSet.has(mod.id);
          const modProgress = calculateModuleProgress(mod.lessons, completedSet);

          return (
            <div key={mod.id} className="space-y-2">
              <div className="space-y-1.5 px-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-xs font-semibold text-foreground/85">
                    {mod.judul}
                  </p>
                  {isModuleLocked ? (
                    <Lock
                      aria-label="Modul terkunci"
                      className="size-3.5 shrink-0 text-muted-foreground"
                    />
                  ) : isEnrolled && mod.lessons.length > 0 ? (
                    <span
                      className={`shrink-0 font-mono text-[11px] font-semibold ${
                        modProgress.percentage === 100
                          ? "text-success"
                          : "text-primary"
                      }`}
                    >
                      {modProgress.percentage}%
                    </span>
                  ) : null}
                </div>
                {isEnrolled && !isModuleLocked && mod.lessons.length > 0 ? (
                  <div className="h-1 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className={`h-full transition-all duration-300 ${
                        modProgress.percentage === 100
                          ? "bg-success"
                          : "bg-primary"
                      }`}
                      style={{ width: `${modProgress.percentage}%` }}
                    />
                  </div>
                ) : null}
              </div>

              <ul className="space-y-1">
                {mod.lessons.map((lesson) => {
                  const isActive = lesson.id === currentLessonId;
                  const isDone = completedSet.has(lesson.id);
                  const isLocked =
                    isModuleLocked || lockedLessonSet.has(lesson.id);
                  const canNavigate =
                    !isLocked && (isEnrolled || lesson.pratinjau);

                  if (!canNavigate) {
                    return (
                      <li
                        key={lesson.id}
                        className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm text-muted-foreground/60"
                      >
                        <span className="flex size-5 shrink-0 items-center justify-center rounded-full border border-border bg-muted/50">
                          <Lock className="size-3" />
                        </span>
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
                        className={`flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-sm transition-colors ${
                          isActive
                            ? "bg-accent font-semibold text-primary"
                            : "text-foreground/85 hover:bg-muted/70 hover:text-foreground"
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          {isDone ? (
                            <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-success text-success-foreground">
                              <Check className="size-3 stroke-[2.5]" />
                            </span>
                          ) : isActive ? (
                            <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                              <Play className="size-2.5 fill-current" />
                            </span>
                          ) : (
                            <span className="flex size-5 shrink-0 items-center justify-center rounded-full border border-border bg-background">
                              <span className="size-1.5 rounded-full bg-muted-foreground/40" />
                            </span>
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
                  lockedQuizSet.has(mod.quiz_id) ? (
                    <li className="flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-sm text-muted-foreground/60">
                      <span className="flex min-w-0 items-center gap-2.5">
                        <span className="flex size-5 shrink-0 items-center justify-center rounded-full border border-border bg-muted/50">
                          <Lock className="size-3" />
                        </span>
                        <span className="truncate">
                          {mod.quiz_judul ?? "Kuis Akhir Modul"}
                        </span>
                      </span>
                    </li>
                  ) : (
                    <li>
                      <Link
                        href={`/kuis/${mod.quiz_id}`}
                        onClick={() => setSidebarOpen(false)}
                        className="flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-sm text-foreground/85 transition-colors hover:bg-muted/70 hover:text-foreground"
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <span
                            className={`flex size-5 shrink-0 items-center justify-center rounded-full ${
                              passedQuizSet.has(mod.quiz_id)
                                ? "bg-success text-success-foreground"
                                : "bg-primary/15 text-primary"
                            }`}
                          >
                            <ClipboardCheck className="size-3" />
                          </span>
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
                  )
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
            className="flex items-center justify-between rounded-xl px-2.5 py-2 text-sm font-medium text-foreground hover:bg-muted"
          >
            <span>Proyek Akhir</span>
            <ChevronRight className="size-4 text-muted-foreground" />
          </Link>
        </div>
      ) : null}
    </nav>
  );

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur-sm">
        <div className="flex h-14 w-full items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2.5">
            <Link
              href={isEnrolled ? "/dasbor" : `/kursus/${courseSlug}`}
              aria-label={isEnrolled ? "Kembali ke dasbor" : "Kembali ke kursus"}
              className={buttonVariants({
                variant: "outline",
                size: "icon-sm",
              })}
            >
              <ArrowLeft className="size-4" />
            </Link>

            <div className="flex min-w-0 items-center gap-2 text-sm">
              <Link
                href={isEnrolled ? "/dasbor" : `/kursus/${courseSlug}`}
                className="truncate text-muted-foreground hover:text-foreground"
              >
                {courseTitle}
              </Link>
              {currentModuleTitle ? (
                <>
                  <span className="hidden text-muted-foreground sm:inline">
                    ·
                  </span>
                  <span className="hidden truncate font-semibold text-foreground sm:inline">
                    {currentModuleTitle}
                  </span>
                </>
              ) : null}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant={focusMode ? "secondary" : "ghost"}
              size="sm"
              className="hidden lg:inline-flex"
              onClick={() => setFocusMode((prev) => !prev)}
              aria-pressed={focusMode}
              title={
                focusMode
                  ? "Tampilkan daftar modul"
                  : "Sembunyikan daftar modul (Mode Fokus)"
              }
            >
              {focusMode ? (
                <PanelRightOpen className="size-4" />
              ) : (
                <PanelRightClose className="size-4" />
              )}
              <span>{focusMode ? "Tampilkan Modul" : "Mode Fokus"}</span>
            </Button>
            <ThemeToggle />
            <Link
              href={isEnrolled ? "/dasbor" : `/kursus/${courseSlug}`}
              className={`hidden sm:inline-flex ${buttonVariants({
                variant: "ghost",
                size: "sm",
              })}`}
            >
              {isEnrolled ? "Dasbor" : "Daftar Kursus"}
            </Link>
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              className="lg:hidden"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-expanded={sidebarOpen}
              aria-label={sidebarOpen ? "Tutup daftar modul" : "Buka daftar modul"}
            >
              {sidebarOpen ? (
                <X className="size-4" />
              ) : (
                <Menu className="size-4" />
              )}
            </Button>
          </div>
        </div>
      </header>

      {sidebarOpen ? (
        <div className="border-b border-border bg-sidebar p-4 lg:hidden">
          {sidebarContent}
        </div>
      ) : null}

      <div className="flex w-full flex-1 flex-col lg:flex-row">
        <main className="min-w-0 flex-1 px-4 py-8 sm:px-10 lg:px-14 xl:px-20 lg:py-10">
          {children}
        </main>

        {!focusMode ? (
          <aside className="hidden w-84 shrink-0 border-l border-border bg-sidebar p-5 lg:block xl:w-96">
            <div className="sticky top-20 max-h-[calc(100vh-10rem)] overflow-y-auto pr-1">
              {sidebarContent}
            </div>
          </aside>
        ) : null}
      </div>

      {bottomBar ? (
        <div className="sticky bottom-0 z-20 border-t border-border bg-background/95 backdrop-blur-sm">
          <div className="w-full px-4 py-3 sm:px-6 lg:px-8">{bottomBar}</div>
        </div>
      ) : null}
    </div>
  );
}
