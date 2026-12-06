"use client";

import { ShieldAlert } from "lucide-react";

export function AdminWorkspaceView() {
  return (
    <section className="space-y-4 rounded-3xl border border-amber-200 bg-white p-5 sm:p-6">
      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
        <ShieldAlert className="h-5 w-5" />
      </div>
      <div>
        <h2 className="text-lg font-extrabold text-slate-900">Administration générale</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Les outils d’administration globale ne sont pas encore activés. Le projet ne possède pas encore de rôle administrateur de plateforme sécurisé ni de politiques d’accès globales.
        </p>
      </div>
      <p className="rounded-xl bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
        Pour protéger les données des tontines, aucun faux utilisateur, faux groupe, faux rapport ou bouton de suspension simulé n’est affiché. Cette console sera activée après la mise en place d’un rôle administrateur côté serveur et de ses règles d’autorisation.
      </p>
    </section>
  );
}
