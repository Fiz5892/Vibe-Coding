import Link from "next/link";
import { Navbar } from "@/components/navbar";

export default function PublikLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">{children}</main>

      <footer className="border-t border-border bg-background py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-sm text-muted-foreground sm:flex-row sm:px-6">
          <p>BelajarVibe — Fondasi Software untuk Vibe Coding</p>
          <div className="flex items-center gap-4">
            <Link href="/kursus" className="hover:text-foreground">
              Katalog Kursus
            </Link>
            <Link href="/masuk" className="hover:text-foreground">
              Masuk
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
