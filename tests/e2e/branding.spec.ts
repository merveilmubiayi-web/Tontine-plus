import { expect, test } from "@playwright/test";

test("l'écran de marque est lisible et respecte la séquence logo puis bienvenue", async ({ page }) => {
  await page.goto("/connexion");

  const dialog = page.getByRole("dialog", { name: "Bienvenue dans Tontine Plus" });
  const logo = page.getByRole("img", { name: "Logo original Tontine+" });
  await expect(dialog).toBeVisible();
  await expect(logo).toBeVisible();
  await expect(logo).toHaveAttribute("src", "https://github.com/user-attachments/assets/12f940ab-0571-463b-8ad9-d25117157334");

  const dimensions = await logo.evaluate((image) => ({
    naturalWidth: (image as HTMLImageElement).naturalWidth,
    naturalHeight: (image as HTMLImageElement).naturalHeight,
  }));
  expect(dimensions.naturalWidth).toBe(1024);
  expect(dimensions.naturalHeight).toBe(1024);

  const viewport = page.viewportSize();
  const box = await logo.boundingBox();
  expect(viewport).not.toBeNull();
  expect(box).not.toBeNull();
  expect(box!.width).toBeLessThanOrEqual(viewport!.width * 0.88 + 1);
  expect(box!.height).toBeLessThanOrEqual(viewport!.height * 0.88 + 1);

  await expect(page.getByText(/Fini les cahiers perdus et les malentendus dans vos likelemba/)).toBeVisible({ timeout: 5_000 });
  await expect(logo).toHaveCount(0);
  await expect(dialog).toHaveCount(0, { timeout: 5_000 });
});
