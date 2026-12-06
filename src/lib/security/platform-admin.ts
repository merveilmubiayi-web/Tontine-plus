export function hasVerifiedPlatformAdminMfa(
  currentLevel: string | null | undefined
): boolean {
  return currentLevel === "aal2";
}

export function isExplicitPlatformAdminResult(value: unknown): value is true {
  return value === true;
}
