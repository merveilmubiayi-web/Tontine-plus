import type { Metadata } from "next";
import { TotpSetup } from "../../../features/auth/components/TotpSetup";

export const metadata: Metadata = { title: "Authentification renforcée | TONTINE PLUS" };

export default function TotpSetupPage() {
  return <TotpSetup />;
}
