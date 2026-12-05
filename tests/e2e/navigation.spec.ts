import { expect, test } from "@playwright/test";

test("l'espace membre et les composants principaux s'affichent", async ({ page }) => {
  page.on("pageerror", (error) => console.log("BROWSER_PAGE_ERROR", error.stack || error.message));
  page.on("console", (message) => {
    if (message.type() === "error") console.log("BROWSER_CONSOLE_ERROR", message.text());
  });
  await page.setViewportSize({ width: 1280, height: 900 });
  const response = await page.goto("/");
  console.log("PAGE_RESPONSE", response?.status());
  console.log("BODY_TEXT", (await page.locator("body").innerText()).slice(0, 1200));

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


test("le tableau de bord membre natif affiche les indicateurs en CDF", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");

  await expect(page.locator("#view-accueil")).toBeVisible();
  await expect(page.locator("#member-confirmed-total")).toContainText("CDF");
  await expect(page.locator("#member-pending-total")).toContainText("CDF");
  await expect(page.getByText("Comprendre les 5 statuts d'une cotisation")).toBeVisible();
  await expect(page.locator("#groups-list-container > div")).toHaveCount(3);
});

test("l'action rapide de création ouvre le formulaire existant", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");

  await page.getByRole("button", { name: "Créer une tontine" }).click();
  await expect(page.locator("#create-group-modal")).toBeVisible();
});


test("la page Mes tontines filtre les groupes et affiche les tours", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");
  await page.locator("#bottom-navigation-items button[aria-label='Tontines']").click();

  await expect(page.locator("#view-tontines")).toBeVisible();
  await expect(page.locator("#view-tontines article")).toHaveCount(3);
  await page.getByRole("button", { name: "Likelemba" }).click();
  await expect(page.locator("#view-tontines article")).toHaveCount(1);
  await page.getByRole("button", { name: "Détails et tours" }).click();

  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByRole("dialog")).toContainText("Sarah Kabongo");
  await expect(page.getByRole("dialog")).toContainText("Patrick Mukendi (Vous)");
  await expect(page.getByRole("dialog")).toContainText("#5");
});
