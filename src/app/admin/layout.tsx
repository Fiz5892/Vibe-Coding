import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { keluarAction } from "@/app/(auth)/actions";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button, buttonVariants } from "@/components/ui/button";
import { requireAdmin } from "@/lib/layanan/auth";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

async function AdminGuardAndShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireAdmin();

  return (
    <div className="min-h-screen bg-muted/20">
      <header className="sticky top-0 z-30 border-b border-border bg-background">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-4 sm:gap-6">
            <Link
              href="/admin"
              className="text-base font-semibold tracking-tight text-foreground"
            >
              Admin BelajarVibe
            </Link>
            <nav
              aria-label="Navigasi admin"
              className="flex items-center gap-3 text-sm"
            >
              <Link
                href="/admin"
                className="text-muted-foreground hover:text-foreground"
              >
                Ringkasan
              </Link>
              <Link
                href="/admin/kursus"
                className="text-muted-foreground hover:text-foreground"
              >
                Kursus
              </Link>
              <Link
                href="/admin/proyek"
                className="text-muted-foreground hover:text-foreground"
              >
                Penilaian Proyek
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <span className="hidden text-xs text-muted-foreground sm:inline">
              {session.profile.nama}
            </span>
            <Link
              href="/dasbor"
              className={buttonVariants({ variant: "ghost", size: "sm" })}
            >
              Lihat situs
            </Link>
            <form action={keluarAction}>
              <Button type="submit" variant="outline" size="sm">
                Keluar
              </Button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl space-y-6 px-4 py-8">
          <div className="h-12 w-64 animate-pulse rounded-lg bg-muted" />
          <div className="h-64 animate-pulse rounded-xl bg-muted" />
        </div>
      }
    >
      <AdminGuardAndShell>{children}</AdminGuardAndShell>
    </Suspense>
  );
}

