import { expect, test } from "@playwright/test";

test.describe("Alur Utama Publik & Keamanan Rute BelajarVibe", () => {
  test("beranda dan katalog tampil rapi tanpa luapan horizontal di layar 360px", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { level: 1 })
    ).toBeVisible();

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasHorizontalOverflow).toBe(false);

    await page.goto("/kursus");
    await expect(
      page.getByRole("heading", { name: "Katalog Kursus" })
    ).toBeVisible();
  });

  test("pengunjung belum login diarahkan ke /masuk saat membuka /dasbor dan /admin", async ({
    page,
  }) => {
    await page.goto("/dasbor");
    await expect(page).toHaveURL(/\/masuk\?next=%2Fdasbor/);

    await page.goto("/admin");
    await expect(page).toHaveURL(/\/masuk\?next=%2Fadmin/);
  });

  test("toggle mode gelap mengubah class dark pada elemen html", async ({
    page,
  }) => {
    await page.goto("/");
    const toggle = page.getByRole("button", {
      name: /ubah mode tampilan terang atau gelap/i,
    });
    const beforeDark = await page.evaluate(() =>
      document.documentElement.classList.contains("dark")
    );
    await toggle.click();
    const afterDark = await page.evaluate(() =>
      document.documentElement.classList.contains("dark")
    );
    expect(afterDark).toBe(!beforeDark);
  });

  test("halaman verifikasi sertifikat menampilkan status tidak ditemukan untuk kode acak", async ({
    page,
  }) => {
    await page.goto("/sertifikat/KODE-TIDAK-ADA");
    await expect(
      page.getByRole("heading", { name: "Sertifikat Tidak Ditemukan" })
    ).toBeVisible();
  });
});

