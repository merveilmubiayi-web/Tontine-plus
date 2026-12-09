"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "../../../lib/supabase/client";

export function AuthGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [securityError, setSecurityError] = useState("");

  useEffect(() => {
    let alive = true;
    let redirecting = false;
    let checking = false;
    const supabase = getSupabaseBrowserClient();

    const checkSession = async () => {
      if (checking || !alive) return;
      checking = true;
      setReady(false);
      setSecurityError("");

      try {
        const { data, error } = await supabase.auth.getSession();
        if (!alive) return;
        if (error || !data.session) {
          if (!redirecting) {
            redirecting = true;
            router.replace("/connexion");
          }
          return;
        }

        const { data: assurance, error: assuranceError } =
          await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
        if (!alive) return;
        if (assuranceError) {
          setSecurityError("Impossible de vérifier le niveau de sécurité de votre session. Rechargez la page ou reconnectez-vous.");
          return;
        }

        if (assurance.currentLevel !== "aal2" && assurance.nextLevel === "aal2") {
          if (!redirecting) {
            redirecting = true;
            router.replace("/securite/mfa/verifier");
          }
          return;
        }

        setReady(true);
      } catch {
        if (alive) {
          setSecurityError("La vérification de sécurité a échoué. Aucun espace privé ne sera affiché.");
        }
      } finally {
        checking = false;
      }
    };

    void checkSession();

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!alive) return;
      if (!session) {
        setReady(false);
        if (!redirecting) {
          redirecting = true;
          router.replace("/connexion");
        }
        return;
      }

      // Supabase Auth callbacks run while its internal lock is held.
      // Defer session/AAL reads until the callback has returned.
      setReady(false);
      window.setTimeout(() => {
        if (alive) void checkSession();
      }, 0);
    });

    return () => {
      alive = false;
      listener.subscription.unsubscribe();
    };
  }, [router]);

  if (securityError) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-100 px-6">
        <section role="alert" className="max-w-md rounded-2xl border border-amber-200 bg-white p-6 text-center shadow-sm">
          <p className="text-sm font-bold text-slate-900">Vérification de sécurité indisponible</p>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">{securityError}</p>
          <button type="button" onClick={() => window.location.reload()} className="mt-4 rounded-xl bg-emerald-800 px-4 py-2.5 text-xs font-bold text-white">
            Réessayer
          </button>
        </section>
      </main>
    );
  }

  if (!ready) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-100 px-6">
        <div className="rounded-2xl border border-emerald-100 bg-white px-6 py-5 text-center shadow-sm">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-800" />
          <p className="mt-3 text-sm font-semibold text-slate-600">Vérification de votre session et de la double authentification…</p>
        </div>
      </main>
    );
  }

  return <>{children}</>;
}
