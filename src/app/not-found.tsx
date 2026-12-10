import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <div className="max-w-md space-y-4 rounded-xl border border-border bg-card p-8">
        <p className="font-mono text-sm font-semibold text-primary">404</p>
        <h1 className="text-2xl font-bold text-foreground">
          Halaman Tidak Ditemukan
        </h1>
        <p className="text-sm text-muted-foreground">
          Tautan yang Anda buka mungkin sudah dipindahkan atau belum tersedia.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link href="/" className={buttonVariants()}>
            Ke beranda
          </Link>
          <Link
            href="/kursus"
            className={buttonVariants({ variant: "outline" })}
          >
            Lihat katalog kursus
          </Link>
        </div>
      </div>
    </div>
  );
}

