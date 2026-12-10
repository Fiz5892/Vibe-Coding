import Link from "next/link";

export default function PublikLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="text-lg font-semibold tracking-tight text-foreground"
          >
            BelajarVibe
          </Link>
          <nav
            aria-label="Navigasi utama"
            className="flex items-center gap-4 text-sm text-muted-foreground"
          >
            <Link
              href="#tentang"
              className="transition-colors hover:text-foreground"
            >
              Tentang
            </Link>
            <Link
              href="#silabus"
              className="transition-colors hover:text-foreground"
            >
              Alur Belajar
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-border bg-background py-6">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-4 text-sm text-muted-foreground sm:flex-row sm:px-6">
          <p>BelajarVibe — Fondasi Software untuk Vibe Coding</p>
          <p>Bahasa Indonesia · MVP Fase 0</p>
        </div>
      </footer>
    </div>
  );
}

