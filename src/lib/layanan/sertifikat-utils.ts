import { randomBytes } from "node:crypto";

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // 32 karakter (256 % 32 === 0, bebas bias modulo)

/**
 * Menghasilkan kode sertifikat acak kriptografis yang sulit ditebak (default 12 karakter).
 */
export function generateCertificateCode(length = 12): string {
  const bytes = randomBytes(length);
  let code = "";
  for (let i = 0; i < length; i += 1) {
    code += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  }
  return code;
}

export interface PublicCertificateView {
  nama: string;
  kursus: string;
  terbitAt: string;
}

/**
 * Memastikan halaman verifikasi publik hanya menerima nama, judul kursus, dan tanggal terbit.
 */
export function toPublicCertificateView(row: {
  nama: string;
  kursus: string;
  terbit_at: string;
}): PublicCertificateView {
  return {
    nama: row.nama,
    kursus: row.kursus,
    terbitAt: row.terbit_at,
  };
}

