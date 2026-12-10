import { createOptionalClient } from "@/lib/supabase/server";
import {
  toPublicCertificateView,
  type PublicCertificateView,
} from "./sertifikat-utils";

/**
 * Memverifikasi keaslian sertifikat berdasarkan kode unik tanpa mengekspos email atau data pribadi lain.
 */
export async function verifyCertificateByCode(
  kode: string
): Promise<PublicCertificateView | null> {
  const cleaned = kode.trim();
  if (!cleaned) return null;

  const supabase = await createOptionalClient();
  if (!supabase) return null;

  const { data, error } = await supabase.rpc("verify_certificate", {
    p_kode: cleaned,
  });

  if (error || !data || data.length === 0) {
    return null;
  }

  return toPublicCertificateView(data[0]);
}

