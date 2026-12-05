import type { Metadata } from "next";
import { AuthForm } from "../../features/auth/components/AuthForm";

export const metadata: Metadata = { title: "Récupération du mot de passe | TONTINE PLUS" };

export default function PasswordRecoveryPage() {
  return <AuthForm mode="reset" />;
}
