"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  daftarAction,
  masukAction,
  resetPasswordAction,
  ubahPasswordAction,
  type AuthActionState,
} from "@/app/(auth)/actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initialState: AuthActionState = {};

function FormStatusMessage({
  error,
  success,
}: {
  error?: string;
  success?: string;
}) {
  if (error) {
    return (
      <div
        role="alert"
        className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
      >
        {error}
      </div>
    );
  }
  if (success) {
    return (
      <div
        role="status"
        className="rounded-lg border border-success/30 bg-success/10 px-3 py-2 text-sm text-success"
      >
        {success}
      </div>
    );
  }
  return null;
}

export function MasukForm({
  nextPath,
  initialError,
}: {
  nextPath?: string;
  initialError?: string;
}) {
  const [state, action, pending] = useActionState(masukAction, initialState);

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="text-xl">Masuk ke BelajarVibe</CardTitle>
        <CardDescription>
          Lanjutkan belajar modul, kuis, dan proyek Anda.
        </CardDescription>
      </CardHeader>
      <form action={action}>
        <CardContent className="space-y-4">
          {nextPath ? <input type="hidden" name="next" value={nextPath} /> : null}
          <FormStatusMessage
            error={state.error ?? initialError}
            success={state.success}
          />
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="nama@contoh.com"
            />
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">Password</Label>
              <Link
                href="/reset-password"
                className="text-xs font-medium text-primary hover:underline"
              >
                Lupa password?
              </Link>
            </div>
            <Input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="Minimal 8 karakter"
            />
          </div>
        </CardContent>
        <CardFooter className="mt-6 flex flex-col gap-3">
          <Button type="submit" className="w-full" size="lg" disabled={pending}>
            {pending ? "Memproses..." : "Masuk"}
          </Button>
          <p className="text-center text-sm text-muted-foreground">
            Belum punya akun?{" "}
            <Link
              href={
                nextPath
                  ? `/daftar?next=${encodeURIComponent(nextPath)}`
                  : "/daftar"
              }
              className="font-medium text-primary hover:underline"
            >
              Daftar sekarang
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}

export function DaftarForm({ nextPath }: { nextPath?: string }) {
  const [state, action, pending] = useActionState(daftarAction, initialState);

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="text-xl">Buat Akun BelajarVibe</CardTitle>
        <CardDescription>
          Daftar gratis untuk mulai belajar konsep software bersama AI.
        </CardDescription>
      </CardHeader>
      <form action={action}>
        <CardContent className="space-y-4">
          {nextPath ? <input type="hidden" name="next" value={nextPath} /> : null}
          <FormStatusMessage error={state.error} success={state.success} />
          <div className="space-y-1.5">
            <Label htmlFor="nama">Nama lengkap</Label>
            <Input
              id="nama"
              name="nama"
              type="text"
              required
              minLength={2}
              autoComplete="name"
              placeholder="Contoh: Budi Santoso"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="nama@contoh.com"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              name="password"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              placeholder="Minimal 8 karakter"
            />
          </div>
        </CardContent>
        <CardFooter className="mt-6 flex flex-col gap-3">
          <Button type="submit" className="w-full" size="lg" disabled={pending}>
            {pending ? "Mendaftarkan..." : "Daftar"}
          </Button>
          <p className="text-center text-sm text-muted-foreground">
            Sudah punya akun?{" "}
            <Link
              href={
                nextPath
                  ? `/masuk?next=${encodeURIComponent(nextPath)}`
                  : "/masuk"
              }
              className="font-medium text-primary hover:underline"
            >
              Masuk di sini
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}

export function ResetPasswordForm({ isUpdateMode }: { isUpdateMode: boolean }) {
  const [reqState, reqAction, reqPending] = useActionState(
    resetPasswordAction,
    initialState
  );
  const [updState, updAction, updPending] = useActionState(
    ubahPasswordAction,
    initialState
  );

  if (isUpdateMode) {
    return (
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-xl">Atur Password Baru</CardTitle>
          <CardDescription>
            Masukkan password baru minimal 8 karakter untuk akun Anda.
          </CardDescription>
        </CardHeader>
        <form action={updAction}>
          <CardContent className="space-y-4">
            <FormStatusMessage
              error={updState.error}
              success={updState.success}
            />
            <div className="space-y-1.5">
              <Label htmlFor="password">Password baru</Label>
              <Input
                id="password"
                name="password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="konfirmasiPassword">Konfirmasi password baru</Label>
              <Input
                id="konfirmasiPassword"
                name="konfirmasiPassword"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
              />
            </div>
          </CardContent>
          <CardFooter className="mt-6 flex flex-col gap-3">
            <Button
              type="submit"
              className="w-full"
              size="lg"
              disabled={updPending}
            >
              {updPending ? "Menyimpan..." : "Simpan password baru"}
            </Button>
            <Link
              href="/dasbor"
              className="text-center text-sm font-medium text-primary hover:underline"
            >
              Ke dasbor pelajar
            </Link>
          </CardFooter>
        </form>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="text-xl">Reset Password</CardTitle>
        <CardDescription>
          Masukkan email terdaftar untuk menerima tautan pengaturan ulang
          password.
        </CardDescription>
      </CardHeader>
      <form action={reqAction}>
        <CardContent className="space-y-4">
          <FormStatusMessage
            error={reqState.error}
            success={reqState.success}
          />
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="nama@contoh.com"
            />
          </div>
        </CardContent>
        <CardFooter className="mt-6 flex flex-col gap-3">
          <Button
            type="submit"
            className="w-full"
            size="lg"
            disabled={reqPending}
          >
            {reqPending ? "Mengirim..." : "Kirim tautan reset"}
          </Button>
          <Link
            href="/masuk"
            className="text-center text-sm font-medium text-primary hover:underline"
          >
            Kembali ke halaman masuk
          </Link>
        </CardFooter>
      </form>
    </Card>
  );
}

