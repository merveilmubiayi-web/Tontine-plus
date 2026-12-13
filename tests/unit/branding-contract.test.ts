import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

test("le layout ne monte plus d'écran d'introduction ni de message de bienvenue", () => {
  const layout = readFileSync("src/app/layout.tsx", "utf8");
  assert.doesNotMatch(layout, /AppIntro/);
  assert.doesNotMatch(layout, /Bienvenue dans Tontine Plus/);
});

test("l'ancienne séquence d'introduction a été retirée du dépôt actif", () => {
  assert.equal(existsSync("src/components/branding/AppIntro.tsx"), false);
});

test("les icônes et le menu utilisent les ressources locales, sans image distante", () => {
  const layout = readFileSync("src/app/layout.tsx", "utf8");
  const manifest = readFileSync("public/manifest.json", "utf8");
  const sidebar = readFileSync("src/components/layout/Sidebar.tsx", "utf8");
  assert.match(layout, /\/icons\/icon-192\.svg/);
  assert.match(manifest, /\/icons\/icon-192\.svg/);
  assert.match(manifest, /\/icons\/icon-512\.svg/);
  assert.doesNotMatch(manifest, /github\.com\/user-attachments/);
});
