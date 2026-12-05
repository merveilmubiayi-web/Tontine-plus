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
  await page.locator("#bottom-navigation button").nth(1).click();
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
  await page.locator("#main-sidebar").getByRole("button", { name: "Utilisateurs", exact: true }).click();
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
  await expect(page.getByLabel("Adresse e-mail (facultatif)")).toBeVisible();
  await expect(page.getByLabel("Adresse e-mail (facultatif)")).not.toHaveAttribute("required");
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
  await page.locator('#bottom-navigation button[aria-label="Cotiser"]').click();
  await expect(page.getByLabel("Montant versé (USD)")).toHaveValue("101.79");
  await page.locator("#currency-select").selectOption("CDF");
  await expect(page.getByLabel("Montant versé (CDF)")).toHaveValue("285000");
  await expect(page.locator("#member-confirmed-total")).toContainText("CDF");
});


test("le membre peut consulter les échéances et envoyer une réclamation", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.locator('#bottom-navigation button[aria-label="Tours"]').click();
  await expect(page.getByRole("heading", { name: "Échéances et ordre des bénéficiaires" })).toBeVisible();
  await page.locator('#bottom-navigation button[aria-label="Membres"]').click();
  await expect(page.getByRole("heading", { name: "Membres et réclamations" })).toBeVisible();
  await page.getByPlaceholder("Objet de la réclamation").fill("Test de réclamation");
  await page.getByPlaceholder("Décrivez votre problème...").fill("Je souhaite vérifier le suivi de ma demande.");
  await page.getByRole("button", { name: "Envoyer" }).click();
  await expect(page.getByText("Test de réclamation")).toBeVisible();
});

test("les opérations sensibles exigent les deux validations dans l'espace responsable", async ({ page }) => {
  await page.goto("/");
  await page.locator("#space-btn-bureau").click();
  await page.locator("#bureau-workspace-react-root").getByRole("button", { name: "Opérations sensibles" }).click();
  await expect(page.getByRole("heading", { name: "Double validation obligatoire" })).toBeVisible();
  await page.getByRole("button", { name: /Accord Trésorier : Non/ }).first().click();
  await expect(page.getByText("Double validation terminée dans la démo.")).toBeVisible();
});

test("la devise USD est également appliquée aux vues Responsable et Administration", async ({ page }) => {
  await page.goto("/");
  await page.locator("#currency-select").selectOption("USD");
  await page.locator("#space-btn-bureau").click();
  await page.getByRole("button", { name: "Trésorerie", exact: true }).click();
  await expect(page.getByText(/\$101,79 USD/).first()).toBeVisible();
  await page.locator("#space-btn-admin").click();
  await page.locator("#main-sidebar").getByRole("button", { name: "Groupes", exact: true }).click();
  await expect(page.getByText(/\$101,79 USD/).first()).toBeVisible();
});

test("le changement de langue s'applique aux pages et revient au français", async ({ page }) => {
  await page.goto("/");
  await page.locator('#bottom-navigation button[aria-label="Tontines"]').click();
  await page.locator("#lang-select").selectOption("ln");
  await expect(page.getByRole("heading", { name: "Ba tontine mpe bituluku na ngai" })).toBeVisible();
  await page.locator("#lang-select").selectOption("fr");
  await expect(page.getByRole("heading", { name: "Mes tontines et groupes" })).toBeVisible();
});

test("les montants saisis en USD sont convertis en CDF dans la démonstration", async ({ page }) => {
  await page.goto("/");
  await page.locator("#currency-select").selectOption("USD");
  await page.getByRole("button", { name: "Créer une tontine" }).click();
  await expect(page.locator("#new-group-amount-label")).toHaveText("Montant (USD)");
  await page.locator("#new-group-name").fill("Tontine USD test");
  await page.locator("#new-group-amount").fill("100");
  await page.getByRole("button", { name: "Créer le groupe" }).click();
  await page.locator("#currency-select").selectOption("CDF");
  await expect(page.locator("#groups-list-container")).toContainText("280 000 CDF");
});

test("le formulaire de cotisation adapte le montant à la devise choisie", async ({ page }) => {
  await page.goto("/");
  await page.locator("#currency-select").selectOption("USD");
  await page.locator('#bottom-navigation button[aria-label="Cotiser"]').click();
  await expect(page.getByLabel("Montant versé (USD)")).toBeVisible();
  await page.getByLabel("Montant versé (USD)").fill("100");
  await page.getByLabel("Référence de transaction").fill("USD-TEST-100");
  await page.getByRole("button", { name: "Envoyer la déclaration" }).click();
  await expect(page.getByText("$100,00 USD", { exact: true })).toBeVisible();
});

test("le responsable publie une annonce et traite une réclamation", async ({ page }) => {
  await page.goto("/");
  await page.locator("#space-btn-bureau").click();
  await page.locator("#main-sidebar").getByRole("button", { name: "Annonces & réclamations", exact: true }).click();
  await page.getByLabel("Titre", { exact: true }).fill("Rappel de cotisation");
  await page.getByLabel("Message", { exact: true }).fill("Merci de payer avant le 15 décembre.");
  await page.getByRole("button", { name: "Publier l’annonce" }).click();
  await expect(page.getByText("Rappel de cotisation")).toBeVisible();
  await page.getByRole("button", { name: "Marquer comme résolue" }).click();
  await expect(page.getByText("Résolue")).toBeVisible();
});

test("la langue Lingala couvre aussi les espaces Responsable et Administration", async ({ page }) => {
  await page.goto("/");
  await page.locator("#lang-select").selectOption("ln");
  await page.locator("#space-btn-bureau").click();
  await expect(page.getByRole("heading", { name: "Boyangeli ya bituluku" })).toBeVisible();
  await page.locator("#main-sidebar").getByRole("button", { name: "Mayebisi mpe bambela", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Kobimisa mayebisi" })).toBeVisible();
  await page.locator("#space-btn-admin").click();
  await expect(page.getByRole("heading", { name: "Bolandi ya TONTINE PLUS" })).toBeVisible();
  await page.locator("#lang-select").selectOption("fr");
  await expect(page.getByRole("heading", { name: "Supervision de TONTINE PLUS" })).toBeVisible();
});

test("le formulaire d'inscription valide le téléphone et la confirmation du mot de passe", async ({ page }) => {
  await page.goto("/inscription");
  const phone = page.getByLabel("Numéro de téléphone");
  await phone.fill("pas-un-numero");
  expect(await phone.evaluate((input) => (input as HTMLInputElement).validity.valid)).toBe(false);
  await phone.fill("+243 812 000 000");
  await page.getByLabel("Mot de passe", { exact: true }).fill("Tontine2026!");
  await page.getByLabel("Confirmer le mot de passe").fill("AutreMotDePasse!");
  await page.getByRole("button", { name: "Créer mon compte" }).click();
  await expect(page.getByText("Les deux mots de passe ne correspondent pas.")).toBeVisible();
});

test("le choix du Lingala traduit aussi tout le formulaire d'inscription", async ({ page }) => {
  await page.goto("/inscription");
  await page.locator("#auth-language-select").selectOption("ln");
  await expect(page.getByRole("heading", { name: "Kosala compte" })).toBeVisible();
  await expect(page.getByText("Numéro ya telefone")).toBeVisible();
  await expect(page.getByText("Kondimisa mot de passe")).toBeVisible();
  await page.locator("#auth-language-select").selectOption("fr");
  await expect(page.getByRole("heading", { name: "Créer un compte" })).toBeVisible();
});


test("le menu latéral donne accès aux annonces du bureau et à toutes les rubriques admin", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");

  await page.locator("#space-btn-bureau").click();
  await page.getByRole("button", { name: "Annonces & réclamations", exact: true }).first().click();
  await expect(page.getByRole("heading", { name: "Publier une annonce" })).toBeVisible();

  await page.locator("#space-btn-admin").click();
  await page.getByRole("button", { name: "Utilisateurs", exact: true }).first().click();
  await expect(page.getByRole("heading", { name: "Gestion des utilisateurs" })).toBeVisible();

  await page.getByRole("button", { name: "Journal d’audit", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Journal d'audit de démonstration" })).toBeVisible();

  await page.locator("#main-sidebar").getByRole("button", { name: "Paramètres", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Paramètres généraux" })).toBeVisible();
});


test("la navigation mobile donne accès aux quatre raccourcis du bureau et de l'administration", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Ouvrir le menu" }).click();
  await page.locator("#space-btn-bureau").click();
  await expect(page.locator('#bottom-navigation button[aria-label="Annonces"]')).toBeVisible();
  await page.locator('#bottom-navigation button[aria-label="Annonces"]').click();
  await expect(page.getByRole("heading", { name: "Publier une annonce" })).toBeVisible();

  await page.getByRole("button", { name: "Ouvrir le menu" }).click();
  await page.locator("#space-btn-admin").click();
  await expect(page.locator('#bottom-navigation button[aria-label="Utilisateurs"]')).toBeVisible();
  await page.locator('#bottom-navigation button[aria-label="Utilisateurs"]').click();
  await expect(page.getByRole("heading", { name: "Gestion des utilisateurs" })).toBeVisible();
  await page.locator('#bottom-navigation button[aria-label="Groupes"]').click();
  await expect(page.getByRole("heading", { name: "Tous les groupes" })).toBeVisible();
});


test("les six écrans de l'administration sont accessibles depuis le menu latéral", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");
  await page.locator("#space-btn-admin").click();

  const screens = [
    ["Supervision & Statistiques", "Supervision de TONTINE PLUS"],
    ["Utilisateurs", "Gestion des utilisateurs"],
    ["Groupes", "Tous les groupes"],
    ["Réclamations", "Réclamations et signalements"],
    ["Journal d’audit", "Journal d'audit de démonstration"],
    ["Paramètres", "Paramètres généraux"],
  ] as const;

  for (const [navigationLabel, heading] of screens) {
    await page.locator("#main-sidebar").getByRole("button", { name: navigationLabel, exact: true }).click();
    await expect(page.getByRole("heading", { name: heading, exact: true })).toBeVisible();
  }
});


test("le service worker PWA est enregistré sans mettre les données privées en cache", async ({ page }) => {
  await page.goto("/");
  await page.waitForFunction(async () => { const registration = await navigator.serviceWorker?.getRegistration("/"); return Boolean(registration?.active); });
  const scriptUrl = await page.evaluate(async () => {
    const registration = await navigator.serviceWorker.getRegistration("/");
    return registration?.active?.scriptURL ?? "";
  });
  expect(scriptUrl).toMatch(/\/sw\.js$/);
  const worker = await page.request.get("/sw.js");
  expect(worker.ok()).toBeTruthy();
  expect(await worker.text()).toContain('request.mode === "navigate"');
});


test("la navigation s’adapte aux formats téléphone, tablette et ordinateur", async ({ page }) => {
  await page.goto("/");
  for (const width of [390, 768]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(page.locator("#bottom-navigation")).toBeVisible();
    await expect(page.locator("#header-page-title")).toBeVisible();
  }
  await page.setViewportSize({ width: 1024, height: 900 });
  await expect(page.locator("#bottom-navigation")).toBeHidden();
  await expect(page.locator("#main-sidebar")).toBeVisible();
});


test("le swahili traduit les trois espaces et reste sélectionné après navigation", async ({ page }) => {
  await page.goto("/");
  await page.locator("#lang-select").selectOption("ln");
  await expect(page.getByRole("heading", { name: "Etanda ya botali" })).toBeVisible();
  await page.locator("#lang-select").selectOption("sw");
  await expect(page.locator("#header-lang-label")).toHaveText("SW");
  await expect(page.getByRole("heading", { name: "Dashibodi" })).toBeVisible();
  await page.locator("#space-btn-bureau").click();
  await expect(page.getByRole("heading", { name: "Usimamizi wa vikundi" })).toBeVisible();
  await page.locator("#space-btn-admin").click();
  await expect(page.getByRole("heading", { name: "Uangalizi wa TONTINE PLUS" })).toBeVisible();
  await page.locator("#main-sidebar").getByRole("button", { name: "Paramètres", exact: true }).click();
  await expect(page.getByLabel("Langue principale")).toHaveValue("sw");
  await page.reload();
  await expect(page.locator("#lang-select")).toHaveValue("sw");
  await expect(page.getByRole("heading", { name: "Dashibodi" })).toBeVisible();
  await page.locator("#lang-select").selectOption("fr");
  await expect(page.getByRole("heading", { name: "Tableau de bord" })).toBeVisible();
});

test("le formulaire de connexion propose aussi le swahili", async ({ page }) => {
  await page.goto("/connexion");
  await page.locator("#auth-language-select").selectOption("sw");
  await expect(page.getByRole("heading", { name: "Ingia" })).toBeVisible();
  await expect(page.getByText("Nambari ya simu")).toBeVisible();
  await page.locator("#auth-language-select").selectOption("fr");
  await expect(page.getByRole("heading", { name: "Connectez-vous" })).toBeVisible();
});
