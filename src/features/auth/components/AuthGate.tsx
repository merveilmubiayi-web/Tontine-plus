"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "../../../lib/supabase/client";

export function AuthGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    let redirecting = false;
    const supabase = getSupabaseBrowserClient();

    const checkSession = async () => {
      const { data, error } = await supabase.auth.getSession();
      if (!alive) return;
      if (error || !data.session) {
        if (!redirecting) {
          redirecting = true;
          router.replace("/connexion");
        }
        return;
      }
      setReady(true);
    };

    void checkSession();

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!alive) return;
      if (!session && !redirecting) {
        redirecting = true;
        router.replace("/connexion");
      } else if (session) {
        setReady(true);
      }
    });

    return () => {
      alive = false;
      listener.subscription.unsubscribe();
    };
  }, [router]);

  if (!ready) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-100 px-6">
        <div className="rounded-2xl border border-emerald-100 bg-white px-6 py-5 text-center shadow-sm">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-800" />
          <p className="mt-3 text-sm font-semibold text-slate-600">Vérification de votre session…</p>
        </div>
      </main>
    );
  }

  return <>{children}</>;
}
