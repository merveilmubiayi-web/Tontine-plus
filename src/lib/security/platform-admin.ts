export function readAalClaimFromJwt(token: string): string | null {
  const segments = token.split(".");
  if (segments.length !== 3 || !segments[1]) return null;

  try {
    const payload = JSON.parse(
      Buffer.from(segments[1], "base64url").toString("utf8")
    ) as { aal?: unknown };
    return typeof payload.aal === "string" ? payload.aal : null;
  } catch {
    return null;
  }
}

export function hasVerifiedPlatformAdminMfa(
  currentLevel: string | null | undefined
): boolean {
  return currentLevel === "aal2";
}

export function isExplicitPlatformAdminResult(value: unknown): value is true {
  return value === true;
}
