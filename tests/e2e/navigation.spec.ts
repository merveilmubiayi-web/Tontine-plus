import { expect, test } from "@playwright/test";

test("l'espace membre et les composants principaux s'affichent", async ({ page }) => {
  page.on("console", (message) => console.log("BROWSER_CONSOLE", message.text()));
  page.on("pageerror", (error) => console.log("BROWSER_ERROR", error.stack || error.message));
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");
  await expect(page.locator("#main-sidebar")).toBeAttached();
  await expect(page.locator("#header-page-title")).toHaveText("Tableau de bord");
  await expect(page.locator("#view-accueil")).toBeVisible();
  await expect(page.locator("#header-space-badge")).toContainText("Membre");
});

test("la navigation Responsable ouvre les outils du président et du trésorier", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");
  await page.locator("#space-btn-bureau").click();
  await expect(page.getByRole("heading", { name: "Gestion des groupes" })).toBeVisible();
  await page.getByRole("button", { name: "Trésorerie", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Contrôle des cotisations" })).toBeVisible();
});

test("la navigation mobile ouvre la vue Tontines", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator("#bottom-navigation")).toBeVisible();
  await page.locator('#bottom-navigation button[aria-label="Tontines"]').click();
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
  await page.locator('#bottom-navigation button[aria-label="Tontines"]').click();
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

test("le membre peut déclarer une cotisation", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.locator('#bottom-navigation button[aria-label="Cotiser"]').click();
  await page.getByLabel("Référence de transaction").fill("MPESA-TEST-2026");
  await page.getByRole("button", { name: "Envoyer la déclaration" }).click();
  await expect(page.getByText("Déclaration enregistrée dans cette démonstration.", { exact: false })).toBeVisible();
  await expect(page.getByText("MPESA-TEST-2026")).toBeVisible();
});

test("l'administration permet de gérer un compte de démonstration", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");
  await page.locator("#space-btn-admin").click();
  await expect(page.getByRole("heading", { name: "Supervision de TONTINE PLUS" })).toBeVisible();
  await page.getByRole("button", { name: "Utilisateurs" }).click();
  await page.getByRole("button", { name: "Actif · Modifier" }).first().click();
  await expect(page.getByRole("button", { name: "Suspendu · Modifier" }).first()).toBeVisible();
});


test("le manifeste PWA est disponible", async ({ page }) => {
  await page.goto("/");
  const manifest = await page.locator('link[rel="manifest"]').getAttribute("href");
  expect(manifest).toBe("/manifest.json");
  const response = await page.request.get("/manifest.json");
  expect(response.ok()).toBeTruthy();
  const data = await response.json();
  expect(data.name).toContain("TONTINE PLUS");
  expect(data.icons).toHaveLength(2);
});

test("les écrans de connexion, inscription et récupération sont accessibles", async ({ page }) => {
  await page.goto("/connexion");
  await expect(page.getByRole("heading", { name: "Connectez-vous" })).toBeVisible();
  await expect(page.getByLabel("Numéro de téléphone")).toBeVisible();
  await page.goto("/inscription");
  await expect(page.getByRole("heading", { name: "Créer un compte" })).toBeVisible();
  await page.getByLabel("Numéro de téléphone").fill("+243 812 000 000");
  await page.getByLabel("Mot de passe", { exact: true }).fill("Tontine2026!");
  await page.getByLabel("Confirmer le mot de passe").fill("Tontine2026!");
  await page.getByRole("button", { name: "Créer mon compte" }).click();
  await expect(page.getByText(/aucun compte réel n.a été créé/i)).toBeVisible();
  await page.goto("/mot-de-passe");
  await expect(page.getByRole("heading", { name: "Mot de passe oublié ?" })).toBeVisible();
});

test("la langue Lingala traduit les libellés principaux de toute la navigation", async ({ page }) => {
  await page.goto("/");
  await page.locator("#lang-select").selectOption("ln");
  await expect(page.getByText("Ba tontine na ngai", { exact: true })).toBeVisible();
  await expect(page.getByText("Esika 1 — Mondimi", { exact: true })).toBeVisible();
});

test("le sélecteur de devise bascule les montants en USD", async ({ page }) => {
  await page.goto("/");
  await page.locator("#currency-select").selectOption("USD");
  await expect(page.locator("#member-confirmed-total")).toContainText("USD");
  await expect(page.locator("#member-pending-total")).toContainText("USD");
  await page.locator("#currency-select").selectOption("CDF");
  await expect(page.locator("#member-confirmed-total")).toContainText("CDF");
});

test("le passage du Lingala au Swahili retraduit toute la navigation", async ({ page }) => {
  await page.goto("/");
  await page.locator("#lang-select").selectOption("ln");
  await expect(page.locator("html")).toHaveAttribute("lang", "ln");
  await page.locator("#lang-select").selectOption("sw");
  await expect(page.locator("html")).toHaveAttribute("lang", "sw");
  await expect(page.locator("#header-page-title")).toHaveText("Dashibodi");
  await expect(page.getByText("Tontine zangu", { exact: true })).toBeVisible();
});
