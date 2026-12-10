import { describe, expect, it } from "vitest";
import { z } from "zod";
import { cn } from "@/lib/utils";

describe("Fondasi proyek BelajarVibe", () => {
  it("memvalidasi skema dasar dengan Zod", () => {
    const schema = z.object({
      judul: z.string().min(3),
    });

    const valid = schema.safeParse({ judul: "Dasar Vibe Coding" });
    const invalid = schema.safeParse({ judul: "ab" });

    expect(valid.success).toBe(true);
    expect(invalid.success).toBe(false);
  });

  it("menggabungkan className dengan helper cn", () => {
    expect(cn("px-4", "py-2")).toBe("px-4 py-2");
  });
});

