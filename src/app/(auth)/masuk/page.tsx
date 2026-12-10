import type { Metadata } from "next";
import { Suspense } from "react";
import { MasukForm } from "@/components/auth/auth-forms";
import { sanitizeRedirectPath } from "@/lib/supabase/middleware";

export const metadata: Metadata = {
  title: "Masuk",
  description: "Masuk ke akun BelajarVibe untuk melanjutkan belajar.",
};

async function MasukContent({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;
  const nextPath = params.next
    ? sanitizeRedirectPath(params.next, "/dasbor")
    : undefined;
  const initialError =
    params.error === "tautan_tidak_valid"
      ? "Tautan autentikasi sudah kedaluwarsa atau tidak valid."
      : undefined;

  return <MasukForm nextPath={nextPath} initialError={initialError} />;
}

export default function MasukPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="h-80 w-full max-w-md animate-pulse rounded-xl border border-border bg-card" />
      }
    >
      <MasukContent searchParams={searchParams} />
    </Suspense>
  );
}

