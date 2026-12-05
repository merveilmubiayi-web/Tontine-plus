import { expect, test } from "@playwright/test";

test("l'espace membre et les composants principaux s'affichent", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");

  await expect(page.locator("#main-sidebar")).toBeAttached();
  await expect(page.locator("#header-page-title")).toHaveText("Tableau de bord");
  await expect(page.locator("#view-accueil")).toBeVisible();
  await expect(page.locator("#header-space-badge")).toContainText("Membre");
});

test("le changement d'espace met à jour le tableau de bord", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");

  await page.locator("#space-btn-bureau").click();
  await expect(page.locator("#header-space-badge")).toContainText("Président");
  await expect(page.locator("#view-bureau-overview")).toBeVisible();
});

test("la navigation mobile ouvre la vue Tontines", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  await expect(page.locator("#bottom-navigation")).toBeVisible();
  await page.locator('#bottom-navigation-items button[aria-label="Tontines"]').click();
  await expect(page.locator("#view-tontines")).toBeVisible();
});
