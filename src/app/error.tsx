"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Button, buttonVariants } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Hanya catat digest/pesan tanpa data sensitif
    console.error("Terjadi kesalahan halaman:", error.digest ?? error.message);
  }, [error]);

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <div className="max-w-md space-y-4 rounded-xl border border-border bg-card p-8">
        <h1 className="text-xl font-bold text-foreground">
          Terjadi Kendala Sementara
        </h1>
        <p className="text-sm text-muted-foreground">
          Halaman gagal dimuat dengan sempurna. Coba muat ulang atau kembali ke
          beranda.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Button type="button" onClick={reset}>
            Coba lagi
          </Button>
          <Link href="/" className={buttonVariants({ variant: "outline" })}>
            Kembali ke beranda
          </Link>
        </div>
      </div>
    </div>
  );
}

