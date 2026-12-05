import type { Metadata } from "next";
import { AuthForm } from "../../features/auth/components/AuthForm";

export const metadata: Metadata = { title: "Connexion | TONTINE PLUS" };

export default function LoginPage() {
  return <AuthForm mode="login" />;
}
