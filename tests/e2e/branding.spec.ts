import { expect, test } from "@playwright/test";

test("l'accès à la connexion est direct, sans écran d'introduction ni message de bienvenue", async ({ page }) => {
  await page.goto("/connexion");
  await expect(page.getByRole("heading", { name: "Connectez-vous" })).toBeVisible();
  await expect(page.getByRole("dialog", { name: "Bienvenue dans Tontine Plus" })).toHaveCount(0);
  await expect(page.getByRole("img", { name: "Logo original Tontine+" })).toHaveCount(0);
  await expect(page.getByText(/Fini les cahiers perdus et les malentendus dans vos likelemba/)).toHaveCount(0);
});
