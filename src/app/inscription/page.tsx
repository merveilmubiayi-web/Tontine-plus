import type { Metadata } from "next";
import { AuthForm } from "../../features/auth/components/AuthForm";

export const metadata: Metadata = { title: "Inscription | TONTINE PLUS" };

export default function RegisterPage() {
  return <AuthForm mode="register" />;
}
