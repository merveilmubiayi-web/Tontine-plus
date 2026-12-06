"use client";

import { useEffect, useState } from "react";
import { LoaderCircle, ShieldAlert, ShieldCheck } from "lucide-react";
import { getSupabaseBrowserClient } from "../../../lib/supabase/client";

type GateState = "checking" | "denied" | "verified";

export function AdminWorkspaceView() {
  const [gate, setGate] = useState<GateState>("checking");

  useEffect(() => {
    let active = true;

    const verifyAccess = async () => {
      const { data, error } = await getSupabaseBrowserClient().auth.getSession();
      if (!active) return;
      if (error || !data.session) {
        setGate("denied");
        return;
      }

      const response = await fetch("/api/platform-admin/access", {
        method: "GET",
        headers: { Authorization: `Bearer ${data.session.access_token}` },
        cache: "no-store",
      });
      if (!active) return;

      if (!response.ok) {
        setGate("denied");
        return;
      }

      const result = (await response.json()) as { authorized?: unknown };
      if (active) setGate(result.authorized === true ? "verified" : "denied");
    };

    void verifyAccess().catch(() => {
      if (active) setGate("denied");
    });

    return () => {
      active = false;
    };
  }, []);

  if (gate === "checking") {
    return (
      <section className="flex items-center gap-3 rounded-3xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
        <LoaderCircle className="h-5 w-5 animate-spin text-emerald-700" />
        Vérification sécurisée des autorisations…
      </section>
    );
  }

  if (gate === "denied") {
    return (
      <section className="space-y-4 rounded-3xl border border-red-200 bg-white p-5 sm:p-6" role="alert">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-red-50 text-red-700">
          <ShieldAlert className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">Accès réservé</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Cet espace est réservé au compte Super Administrateur explicitement autorisé, après vérification multifacteur.
          </p>
        </div>
        <p className="rounded-xl bg-red-50 p-3 text-xs leading-relaxed text-red-900">
          Votre session ne possède pas actuellement les autorisations requises. Les paramètres généraux et les données de la plateforme restent inaccessibles.
        </p>
      </section>
    );
  }

  return (
    <section className="space-y-4 rounded-3xl border border-emerald-200 bg-white p-5 sm:p-6">
      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
        <ShieldCheck className="h-5 w-5" />
      </div>
      <div>
        <h2 className="text-lg font-extrabold text-slate-900">Accès Super Administrateur vérifié</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Votre identité, votre autorisation explicite et votre authentification renforcée ont été vérifiées côté serveur et dans la base de données.
        </p>
      </div>
      <p className="rounded-xl bg-emerald-50 p-3 text-xs leading-relaxed text-emerald-900">
        La console générale reste désactivée jusqu’à la réussite des tests de sécurité sur les comptes membre, président, utilisateur non autorisé et Super Administrateur.
      </p>
    </section>
  );
}
