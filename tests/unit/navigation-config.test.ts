import assert from "node:assert/strict";
import test from "node:test";
import { bottomNavigationBySpace, spaceNavigationConfig } from "../../src/components/navigation/navigation-config";

const spaces = ["membre", "bureau", "admin"] as const;

test("les trois espaces disposent d'une configuration de navigation", () => {
  for (const space of spaces) {
    assert.ok(spaceNavigationConfig[space], `configuration absente pour ${space}`);
    assert.ok(bottomNavigationBySpace[space].length > 0, `navigation mobile vide pour ${space}`);
  }
  for (const id of ["admin-overview", "admin-users", "admin-groups", "admin-claims"]) {
    assert.ok(bottomNavigationBySpace.admin.some((item) => item.id === id), `${id} absent de la navigation mobile admin`);
  }
});

test("les identifiants des menus mobiles sont uniques dans chaque espace", () => {
  for (const space of spaces) {
    const ids = bottomNavigationBySpace[space].map((item) => item.id);
    assert.equal(new Set(ids).size, ids.length, `identifiant dupliqué dans ${space}`);
  }
});

test("les menus mobiles ciblent des vues existantes dans la configuration de chaque espace", () => {
  for (const space of spaces) {
    const sidebarIds = new Set(spaceNavigationConfig[space].sidebarItems.map((item) => item.id));
    for (const item of bottomNavigationBySpace[space]) {
      assert.ok(sidebarIds.has(item.id), `${item.id} absent du menu latéral de ${space}`);
    }
  }
});

test("les éléments de navigation possèdent un libellé et une icône", () => {
  for (const space of spaces) {
    for (const item of [...spaceNavigationConfig[space].sidebarItems, ...bottomNavigationBySpace[space]]) {
      assert.ok(item.label.trim().length > 0);
      assert.ok(item.icon.trim().length > 0);
    }
  }
});


test("les vues secondaires du bureau et de l'administration sont accessibles depuis le menu latéral", () => {
  const bureauIds = spaceNavigationConfig.bureau.sidebarItems.map((item) => item.id);
  assert.ok(bureauIds.includes("bureau-community"));
  assert.ok(bottomNavigationBySpace.bureau.some((item) => item.id === "bureau-community"));

  const adminIds = spaceNavigationConfig.admin.sidebarItems.map((item) => item.id);
  for (const id of ["admin-overview", "admin-users", "admin-groups", "admin-claims", "admin-audit", "admin-settings"]) {
    assert.ok(adminIds.includes(id), `${id} absent du menu administration`);
  }
});
