import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  hasVerifiedPlatformAdminMfa,
  isExplicitPlatformAdminResult,
  readAalClaimFromJwt,
} from "../../src/lib/security/platform-admin";

test("le claim AAL du JWT est extrait après validation serveur du jeton", () => {
  const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const aal2 = `header.${encode({ aal: "aal2" })}.signature`;
  const aal1 = `header.${encode({ aal: "aal1" })}.signature`;
  assert.equal(readAalClaimFromJwt(aal2), "aal2");
  assert.equal(readAalClaimFromJwt(aal1), "aal1");
  assert.equal(readAalClaimFromJwt("not-a-jwt"), null);
  assert.equal(readAalClaimFromJwt("header.invalid.signature"), null);
});

test("un Super Administrateur doit avoir une session AAL2 vérifiée", () => {
  assert.equal(hasVerifiedPlatformAdminMfa("aal2"), true);
  assert.equal(hasVerifiedPlatformAdminMfa("aal1"), false);
  assert.equal(hasVerifiedPlatformAdminMfa(null), false);
  assert.equal(hasVerifiedPlatformAdminMfa(undefined), false);
});

test("seul le booléen true renvoyé par PostgreSQL autorise l'accès", () => {
  assert.equal(isExplicitPlatformAdminResult(true), true);
  assert.equal(isExplicitPlatformAdminResult(false), false);
  assert.equal(isExplicitPlatformAdminResult("true"), false);
  assert.equal(isExplicitPlatformAdminResult(1), false);
  assert.equal(isExplicitPlatformAdminResult(null), false);
});

test("la clé service_role ne peut pas être configurée dans le client navigateur", () => {
  const client = readFileSync("src/lib/supabase/client.ts", "utf8");
  assert.doesNotMatch(client, /process\.env\.[A-Z0-9_]*SERVICE_ROLE/i);
  assert.doesNotMatch(client, /NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY/i);
});

test("la route d'accès admin vérifie l'identité, le MFA et l'autorisation SQL", () => {
  const route = readFileSync("src/app/api/platform-admin/access/route.ts", "utf8");
  assert.match(route, /auth\.getUser\(token\)/);
  assert.match(route, /readAalClaimFromJwt\(token\)/);
  assert.ok(route.indexOf("auth.getUser(token)") < route.indexOf("readAalClaimFromJwt(token)"));
  assert.match(route, /rpc\([\s\S]*"is_platform_super_admin"/);
  assert.match(route, /Cache-Control/);
  assert.doesNotMatch(route, /SERVICE_ROLE_KEY/i);
});

test("la route de la console revalide MFA et allowlist avant de lire les agrégats", () => {
  const route = readFileSync("src/app/api/platform-admin/overview/route.ts", "utf8");
  assert.match(route, /auth\.getUser\(token\)/);
  assert.match(route, /hasVerifiedPlatformAdminMfa/);
  assert.match(route, /rpc\("is_platform_super_admin"\)/);
  assert.match(route, /rpc\("get_platform_admin_overview"\)/);
  assert.ok(
    route.indexOf('rpc("is_platform_super_admin")') < route.indexOf('rpc("get_platform_admin_overview")'),
    "l'autorisation Super Admin doit être vérifiée avant de lire les agrégats"
  );
  assert.match(route, /no-store/);
  assert.doesNotMatch(route, /SERVICE_ROLE_KEY/i);
});

test("la console Super Admin affiche des agrégats réels et garde les fonds des groupes hors de sa portée", () => {
  const consoleView = readFileSync("src/features/admin/components/ManagementWorkspaceViews.tsx", "utf8");
  assert.match(consoleView, /\/api\/platform-admin\/overview/);
  assert.match(consoleView, /confirmed_volume_cdf_equivalent/);
  assert.match(consoleView, /contributions_pending/);
  assert.match(consoleView, /ne valide pas les cotisations, ne détient pas les fonds/);
  assert.doesNotMatch(consoleView, /Patrick Mukendi|fake|demo/i);
});

test("l'application exige AAL2 avant d'afficher un espace privé lorsqu'un facteur MFA est enregistré", () => {
  const gate = readFileSync("src/features/auth/components/AuthGate.tsx", "utf8");
  assert.match(gate, /getAuthenticatorAssuranceLevel/);
  assert.match(gate, /assurance\.currentLevel !== "aal2" && assurance.nextLevel === "aal2"/);
  assert.match(gate, /\/securite\/mfa\/verifier/);
  assert.match(gate, /window\.setTimeout/);
});

test("le parcours de vérification TOTP confirme AAL2 après le code", () => {
  const challenge = readFileSync("src/features/auth/components/TotpChallenge.tsx", "utf8");
  assert.match(challenge, /mfa\.challenge/);
  assert.match(challenge, /mfa\.verify/);
  assert.match(challenge, /assurance\.currentLevel !== "aal2"/);
});
