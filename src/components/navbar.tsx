import Link from "next/link";
import { Suspense } from "react";
import { Code2 } from "lucide-react";
import { keluarAction } from "@/app/(auth)/actions";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button, buttonVariants } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/layanan/auth";

async function NavAuthLinks() {
  const session = await getCurrentUser();

  if (!session) {
    return (
      <div className="flex items-center gap-1.5 sm:gap-2">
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
    <header className="sticky top-0 z-30 border-b border-border/80 bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-4 sm:gap-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-base font-bold tracking-tight text-foreground sm:text-lg"
          >
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
              <Code2 className="size-4" />
            </span>
            <span>BelajarVibe</span>
          </Link>
          <nav aria-label="Navigasi utama" className="flex items-center gap-1">
            <Link
              href="/kursus"
              className="rounded-lg px-2.5 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              Katalog
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <ThemeToggle />
          <Suspense
            fallback={
              <div className="h-8 w-24 animate-pulse rounded-lg bg-muted" />
            }
          >
            <NavAuthLinks />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
