import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  hasVerifiedPlatformAdminMfa,
  isExplicitPlatformAdminResult,
} from "../../src/lib/security/platform-admin";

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
  assert.match(route, /getAuthenticatorAssuranceLevel\(token\)/);
  assert.match(route, /rpc\("is_platform_super_admin"\)/);
  assert.match(route, /Cache-Control/);
  assert.doesNotMatch(route, /SERVICE_ROLE_KEY/i);
});
