import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

test("l'écran d'ouverture affiche le fichier logo original pendant exactement trois secondes", () => {
  const source = readFileSync("src/components/branding/AppIntro.tsx", "utf8");
  assert.match(source, /setTimeout\(\(\) => setStep\("message"\), 3000\)/);
  assert.match(source, /src="https:\/\/github\.com\/user-attachments\/assets\/12f940ab-0571-463b-8ad9-d25117157334"/);
  assert.match(source, /alt="Logo original Tontine\+"/);
  assert.match(source, /objectFit: "contain"/);
});

test("le message de bienvenue existant reste affiché de trois à six secondes", () => {
  const source = readFileSync("src/components/branding/AppIntro.tsx", "utf8");
  assert.match(source, /setTimeout\(\(\) => setStep\("hidden"\), 6000\)/);
  assert.match(source, /Fini les cahiers perdus et les malentendus dans vos likelemba/);
  assert.match(source, /chaque cotisation est déclarée, vérifiée et visible par tout le groupe/);
});

test("le menu, le manifeste PWA et les icônes de navigateur utilisent le même chemin de marque", () => {
  const sidebar = readFileSync("src/components/layout/Sidebar.tsx", "utf8");
  const manifest = readFileSync("public/manifest.json", "utf8");
  const layout = readFileSync("src/app/layout.tsx", "utf8");
  for (const source of [sidebar, manifest, layout]) {
    assert.ok(source.includes("https://github.com/user-attachments/assets/12f940ab-0571-463b-8ad9-d25117157334"));
  }
});
