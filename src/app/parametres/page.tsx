import type { Metadata } from "next";
import { TotpSetup } from "../../features/auth/components/TotpSetup";

export const metadata: Metadata = { title: "Paramètres | TONTINE PLUS" };

export default function SettingsPage() {
  return <TotpSetup />;
}
