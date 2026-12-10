import type { Metadata } from "next";
import { Suspense } from "react";
import { ResetPasswordForm } from "@/components/auth/auth-forms";

export const metadata: Metadata = {
  title: "Reset Password",
  description: "Atur ulang password akun BelajarVibe Anda.",
};

async function ResetPasswordContent({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>;
}) {
  const params = await searchParams;
  return <ResetPasswordForm isUpdateMode={params.mode === "update"} />;
}

export default function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="h-64 w-full max-w-md animate-pulse rounded-xl border border-border bg-card" />
      }
    >
      <ResetPasswordContent searchParams={searchParams} />
    </Suspense>
  );
}

