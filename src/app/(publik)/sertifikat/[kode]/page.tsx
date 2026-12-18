import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Award, ShieldAlert } from "lucide-react";
import { PrintCertificateButton } from "@/components/belajar/print-certificate-button";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { verifyCertificateByCode } from "@/lib/layanan/sertifikat";

export const metadata: Metadata = {
  title: "Verifikasi Sertifikat",
  description: "Halaman verifikasi keaslian sertifikat BelajarVibe.",
};

async function SertifikatContent({
  params,
}: {
  params: Promise<{ kode: string }>;
}) {
  const { kode } = await params;
  const cert = await verifyCertificateByCode(kode);

  if (!cert) {
    return (
      <Card className="mx-auto max-w-xl">
        <CardHeader className="text-center">
          <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <ShieldAlert className="size-6" />
          </div>
          <CardTitle className="text-xl">Sertifikat Tidak Ditemukan</CardTitle>
          <CardDescription>
            Kode sertifikat{" "}
            <span className="font-mono font-medium text-foreground">
              {kode}
            </span>{" "}
            tidak terdaftar di sistem BelajarVibe.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center">
          <Link href="/" className={buttonVariants({ variant: "outline" })}>
            Kembali ke beranda
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="mx-auto max-w-2xl border-success/40">
      <CardHeader className="space-y-3 text-center">
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-success/15 text-success">
          <Award className="size-7" />
        </div>
        <div className="flex justify-center">
          <Badge variant="success">Sertifikat Terverifikasi</Badge>
        </div>
        <CardTitle className="text-2xl sm:text-3xl">{cert.nama}</CardTitle>
        <CardDescription className="text-base">
          Telah menyelesaikan kursus dan proyek akhir pada program:
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6 text-center">
        <div className="rounded-xl border border-border bg-muted/40 p-5">
          <p className="text-xl font-semibold text-foreground">{cert.kursus}</p>
        </div>

        <div className="grid gap-4 text-sm sm:grid-cols-2">
          <div className="rounded-lg border border-border p-3">
            <p className="text-xs text-muted-foreground">Kode Sertifikat</p>
            <p className="mt-1 font-mono font-semibold text-foreground">
              {kode}
            </p>
          </div>
          <div className="rounded-lg border border-border p-3">
            <p className="text-xs text-muted-foreground">Tanggal Terbit</p>
            <p className="mt-1 font-semibold text-foreground">
              {new Date(cert.terbitAt).toLocaleDateString("id-ID", {
                dateStyle: "long",
              })}
            </p>
          </div>
        </div>

        <div className="flex justify-center pt-2 print:hidden">
          <PrintCertificateButton />
        </div>
      </CardContent>
    </Card>
  );
}

export default function VerifikasiSertifikatPage({
  params,
}: {
  params: Promise<{ kode: string }>;
}) {
  return (
    <div className="w-full px-4 py-12 sm:px-6 sm:py-16 lg:px-10">
      <Suspense
        fallback={
          <div className="mx-auto h-72 max-w-xl animate-pulse rounded-xl bg-muted" />
        }
      >
        <SertifikatContent params={params} />
      </Suspense>
    </div>
  );
}

