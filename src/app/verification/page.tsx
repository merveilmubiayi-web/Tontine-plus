import type { Metadata } from "next";
import { VerificationForm } from "../../features/auth/components/VerificationForm";

export const metadata: Metadata = { title: "Vérification du compte | TONTINE PLUS" };

export default function VerificationPage() {
  return <VerificationForm />;
}
