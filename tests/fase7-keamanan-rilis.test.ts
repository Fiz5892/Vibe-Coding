import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

function walkFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walkFiles(full));
    } else if (entry.isFile() && /\.(ts|tsx|js|jsx)$/.test(entry.name)) {
      files.push(full);
    }
  }
  return files;
}

describe("Fase 7: Audit Keamanan Rahasia & Kesiapan Rilis", () => {
  const srcFiles = walkFiles(path.join(process.cwd(), "src"));

  it("memastikan tidak ada komponen klien yang mengakses service role key atau createAdminClient", () => {
    for (const filePath of srcFiles) {
      const content = fs.readFileSync(filePath, "utf8");
      const isClientComponent =
        content.startsWith('"use client"') || content.startsWith("'use client'");
      if (isClientComponent) {
        expect(content).not.toContain("SUPABASE_SERVICE_ROLE_KEY");
        expect(content).not.toContain("createAdminClient");
      }
    }
  });

  it("memastikan tidak ada kunci rahasia Supabase/JWT hardcode di folder src/", () => {
    for (const filePath of srcFiles) {
      const content = fs.readFileSync(filePath, "utf8");
      expect(content).not.toMatch(/eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}/);
      expect(content).not.toMatch(/sb_secret_[A-Za-z0-9_-]{16,}/);
    }
  });

  it("memastikan .env.example tersedia tanpa rahasia asli dan .env* diabaikan oleh .gitignore", () => {
    const root = process.cwd();
    const envExamplePath = path.join(root, ".env.example");
    expect(fs.existsSync(envExamplePath)).toBe(true);
    const envExample = fs.readFileSync(envExamplePath, "utf8");
    expect(envExample).not.toMatch(/eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}/);
    const gitignore = fs.readFileSync(path.join(root, ".gitignore"), "utf8");
    expect(gitignore).toContain(".env*");
    expect(gitignore).toContain("!.env.example");
  });
});
