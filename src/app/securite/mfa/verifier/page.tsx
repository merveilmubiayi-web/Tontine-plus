import type { Metadata } from "next";
import { TotpChallenge } from "../../../../features/auth/components/TotpChallenge";

export const metadata: Metadata = { title: "Vérification en deux étapes | TONTINE PLUS" };

export default function TotpChallengePage() {
  return <TotpChallenge />;
}
