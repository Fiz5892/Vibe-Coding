import type { Metadata } from "next";
import { Suspense } from "react";
import { DaftarForm } from "@/components/auth/auth-forms";
import { sanitizeRedirectPath } from "@/lib/supabase/middleware";

export const metadata: Metadata = {
  title: "Daftar",
  description: "Buat akun gratis di BelajarVibe.",
};

async function DaftarContent({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  const nextPath = params.next
    ? sanitizeRedirectPath(params.next, "/dasbor")
    : undefined;

  return <DaftarForm nextPath={nextPath} />;
}

export default function DaftarPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="h-96 w-full max-w-md animate-pulse rounded-xl border border-border bg-card" />
      }
    >
      <DaftarContent searchParams={searchParams} />
    </Suspense>
  );
}

