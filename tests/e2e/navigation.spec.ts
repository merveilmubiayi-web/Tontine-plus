import { expect, test } from "@playwright/test";

test("la page de connexion affiche le formulaire Supabase réel", async ({ page }) => {
  await page.goto("/connexion");
  await expect(page.getByRole("heading", { name: "Connectez-vous" })).toBeVisible();
  await expect(page.getByLabel("Numéro de téléphone")).toBeVisible();
  await expect(page.getByLabel("Mot de passe", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Se connecter" })).toBeVisible();
});

test("l'inscription refuse une confirmation de mot de passe différente", async ({ page }) => {
  await page.goto("/inscription");
  await expect(page.getByRole("heading", { name: "Créer un compte" })).toBeVisible();
  const phone = page.getByLabel("Numéro de téléphone");
  await phone.fill("+243 812 000 000");
  await expect(page.getByLabel("Adresse e-mail (facultatif)")).toBeVisible();
  await expect(page.getByLabel("Adresse e-mail (facultatif)")).not.toHaveAttribute("required");
  await page.getByLabel("Mot de passe", { exact: true }).fill("Tontine2026!");
  await page.getByLabel("Confirmer le mot de passe").fill("AutreMotDePasse!");
  await page.getByRole("button", { name: "Créer mon compte" }).click();
  await expect(page.getByText("Les deux mots de passe ne correspondent pas.")).toBeVisible();
});

test("le formulaire d'inscription traduit ses libellés en lingala", async ({ page }) => {
  await page.goto("/inscription");
  await page.getByRole("button", { name: "Lingala" }).click();
  await expect(page.getByRole("heading", { name: "Kosala compte" })).toBeVisible();
  await expect(page.getByText("Numéro ya telefone", { exact: true })).toBeVisible();
  await expect(page.getByText("Kondimisa mot de passe")).toBeVisible();
  await page.getByRole("button", { name: "Français" }).click();
  await expect(page.getByRole("heading", { name: "Créer un compte" })).toBeVisible();
});

test("le formulaire d'inscription est disponible en swahili", async ({ page }) => {
  await page.goto("/inscription");
  await page.getByRole("button", { name: "Swahili" }).click();
  await expect(page.getByRole("heading", { name: "Fungua akaunti" })).toBeVisible();
  await expect(page.getByText("Nambari ya simu")).toBeVisible();
  await expect(page.getByText("Thibitisha nenosiri")).toBeVisible();
});

test("le formulaire de connexion est disponible en swahili", async ({ page }) => {
  await page.goto("/connexion");
  await page.getByRole("button", { name: "Swahili" }).click();
  await expect(page.getByRole("heading", { name: "Ingia kwenye akaunti" })).toBeVisible();
  await expect(page.getByText("Nambari ya simu")).toBeVisible();
});

test("la récupération de mot de passe affiche le parcours SMS", async ({ page }) => {
  await page.goto("/mot-de-passe");
  await expect(page.getByRole("heading", { name: "Mot de passe oublié ?" })).toBeVisible();
  await expect(page.getByLabel("Numéro de téléphone")).toBeVisible();
  await expect(page.getByRole("button", { name: "Envoyer le code SMS" })).toBeVisible();
});

test("la vérification du téléphone affiche le formulaire de code SMS", async ({ page }) => {
  await page.goto("/verification?phone=%2B243812000000");
  await expect(page.getByRole("heading", { name: "Vérifiez votre numéro" })).toBeVisible();
  await expect(page.getByLabel("Numéro de téléphone")).toHaveValue("+243812000000");
  await expect(page.getByLabel("Code de vérification")).toBeVisible();
  await expect(page.getByRole("button", { name: "Vérifier le numéro" })).toBeVisible();
});

test("le formulaire de connexion est entièrement disponible en lingala", async ({ page }) => {
  await page.goto("/connexion");
  await page.getByRole("button", { name: "Lingala" }).click();
  await expect(page.getByRole("heading", { name: "Kota na compte" })).toBeVisible();
  await expect(page.getByText("Numéro ya telefone")).toBeVisible();
  await page.getByRole("button", { name: "Français" }).click();
  await expect(page.getByRole("heading", { name: "Connectez-vous" })).toBeVisible();
});

test("le manifeste PWA est disponible", async ({ page }) => {
  await page.goto("/connexion");
  const response = await page.request.get("/manifest.json");
  expect(response.ok()).toBeTruthy();
  const manifest = await response.json();
  expect(manifest.name).toContain("TONTINE PLUS");
  expect(manifest.icons).toHaveLength(2);
});


test("les cinq langues sont disponibles dans le sélecteur d'inscription", async ({ page }) => {
  await page.goto("/inscription");
  for (const language of ["Français", "Lingala", "Swahili", "Tshiluba", "Kikongo"]) {
    await expect(page.getByRole("button", { name: language })).toBeVisible();
  }
  await page.getByRole("button", { name: "Tshiluba" }).click();
  await expect(page.getByRole("button", { name: "Tshiluba" })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Kikongo" }).click();
  await expect(page.getByRole("button", { name: "Kikongo" })).toHaveAttribute("aria-pressed", "true");
});
