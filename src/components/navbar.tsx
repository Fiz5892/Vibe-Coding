import Link from "next/link";
import { Suspense } from "react";
import { keluarAction } from "@/app/(auth)/actions";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button, buttonVariants } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/layanan/auth";

async function NavAuthLinks() {
  const session = await getCurrentUser();

  if (!session) {
    return (
      <div className="flex items-center gap-2">
        <Link
          href="/masuk"
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          Masuk
        </Link>
        <Link
          href="/daftar"
          className={buttonVariants({ variant: "default", size: "sm" })}
        >
          Daftar
        </Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1.5 sm:gap-2">
      <Link
        href="/dasbor"
        className={buttonVariants({ variant: "ghost", size: "sm" })}
      >
        Dasbor
      </Link>
      {session.profile.role === "admin" ? (
        <Link
          href="/admin"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          Admin
        </Link>
      ) : null}
      <form action={keluarAction}>
        <Button type="submit" variant="ghost" size="sm">
          Keluar
        </Button>
      </form>
    </div>
  );
}

export function Navbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="flex items-center gap-2 text-base font-bold tracking-tight text-foreground"
          >
            <span className="font-mono text-sm font-bold text-primary">
              &lt;/&gt;
            </span>
            <span>BelajarVibe</span>
          </Link>
          <nav aria-label="Navigasi utama" className="flex items-center gap-4">
            <Link
              href="/kursus"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Kursus
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <ThemeToggle />
          <Suspense
            fallback={
              <div className="h-8 w-24 animate-pulse rounded-md bg-muted" />
            }
          >
            <NavAuthLinks />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
