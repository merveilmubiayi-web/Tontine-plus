"use client";

import { useMemo, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  Plus,
  Users,
  X,
} from "lucide-react";
import { demoGroups, type GroupType, type TontineGroup } from "../../../mocks/groups";\nimport { formatCdf, useAppCurrency } from "../../../lib/preferences";
import { formatCdf as formatAmount, useAppCurrency } from "../../../lib/preferences";

declare global {
  interface Window {
    openModal?: (id: string) => void;
  }
}

const filters: { label: string; value: "all" | GroupType }[] = [
  { label: "Tous", value: "all" },
  { label: "Likelemba", value: "Tontine rotative" },
  { label: "Organisations", value: "Cotisation organisation" },
  { label: "Cagnottes", value: "Cagnotte événement" },
];

const statusStyles: Record<string, string> = {
  "Confirmée": "bg-emerald-100 text-emerald-800",
  "En attente de validation": "bg-amber-100 text-amber-800",
  "Déclarée": "bg-sky-100 text-sky-800",
  "Rejetée": "bg-rose-100 text-rose-800",
  "En retard": "bg-red-100 text-red-800",
};

export function MemberGroupsView() {
  const currency = useAppCurrency();
  const [activeFilter, setActiveFilter] = useState<"all" | GroupType>("all");
  const [selectedGroup, setSelectedGroup] = useState<TontineGroup | null>(null);

  const visibleGroups = useMemo(
    () => activeFilter === "all"
      ? demoGroups
      : demoGroups.filter((group) => group.type === activeFilter),
    [activeFilter],
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Mes tontines et groupes</h2>
          <p className="mt-1 text-xs text-slate-500">
            Consultez les cotisations, les membres et l&apos;ordre des bénéficiaires.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => window.openModal?.("join-group-modal")}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            Code invitation
          </button>
          <button
            type="button"
            onClick={() => window.openModal?.("create-group-modal")}
            className="flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-800"
          >
            <Plus className="h-4 w-4" />
            Créer
          </button>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1" aria-label="Filtrer les groupes">
        {filters.map((filter) => {
          const active = activeFilter === filter.value;
          return (
            <button
              key={filter.value}
              type="button"
              aria-pressed={active}
              onClick={() => setActiveFilter(filter.value)}
              className={active
                ? "shrink-0 rounded-full bg-emerald-800 px-3.5 py-1.5 text-xs font-bold text-white"
                : "shrink-0 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-600 hover:border-emerald-300"}
            >
              {filter.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {visibleGroups.map((group) => {
          const confirmedCount = group.members.filter((member) => member.status === "Confirmée").length;
          const progress = Math.round((confirmedCount / group.members.length) * 100);
          return (
            <article key={group.id} className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-4 transition-colors hover:border-emerald-300">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <span className="inline-flex rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-bold uppercase text-emerald-700">
                    {group.type} · Code {group.code}
                  </span>
                  <h3 className="mt-2 text-sm font-extrabold text-slate-900">{group.name}</h3>
                  <p className="mt-1 text-xs font-semibold text-slate-600">{formatAmount(group.amountCdf, currency)} / {group.frequency.toLowerCase()}</p>
                </div>
                <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-extrabold text-emerald-800">
                  {progress}%
                </span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-emerald-600" style={{ width: `${progress}%` }} />
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="flex items-start gap-2 text-slate-600">
                  <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                  <span>Échéance<br /><strong className="text-slate-800">{group.nextDueDate}</strong></span>
                </div>
                <div className="flex items-start gap-2 text-slate-600">
                  <Users className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                  <span>Membres<br /><strong className="text-slate-800">{group.members.length}</strong></span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <p className="min-w-0 truncate text-xs text-slate-600">
                  Bénéficiaire : <strong className="text-slate-800">{group.nextBeneficiary}</strong>
                </p>
                <button
                  type="button"
                  onClick={() => setSelectedGroup(group)}
                  className="shrink-0 text-xs font-bold text-emerald-700 hover:underline"
                >
                  Détails et tours
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {visibleGroups.length === 0 && (
        <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          Aucun groupe ne correspond à ce filtre.
        </p>
      )}

      {selectedGroup && (
        <div
          className="fixed inset-0 z-[70] flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedGroup(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="member-group-detail-title"
            className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
          >
            <div className="relative bg-emerald-900 p-5 text-white">
              <button
                type="button"
                aria-label="Fermer les détails du groupe"
                onClick={() => setSelectedGroup(null)}
                className="absolute right-4 top-4 rounded-full bg-white/15 p-2 hover:bg-white/25"
              >
                <X className="h-4 w-4" />
              </button>
              <span className="inline-flex rounded-full bg-amber-400/20 px-2.5 py-1 text-[10px] font-bold uppercase text-amber-300">
                {selectedGroup.type}
              </span>
              <h3 id="member-group-detail-title" className="mt-2 pr-10 text-lg font-extrabold">
                {selectedGroup.name}
              </h3>
              <p className="mt-1 text-xs text-emerald-100">Code : {selectedGroup.code}</p>
              <p className="mt-3 text-xs text-emerald-100">
                Président : {selectedGroup.president} · Trésorier : {selectedGroup.treasurer}
              </p>
            </div>

            <div className="space-y-4 overflow-y-auto p-5">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-[10px] font-semibold uppercase text-slate-500">Cotisation</p>
                  <p className="mt-1 text-sm font-extrabold text-slate-900">{formatAmount(selectedGroup.amountCdf, currency)}</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-[10px] font-semibold uppercase text-slate-500">Cycle</p>
                  <p className="mt-1 text-sm font-extrabold text-slate-900">{selectedGroup.currentCycle} / {selectedGroup.totalCycles}</p>
                </div>
              </div>

              <div>
                <h4 className="mb-3 text-sm font-extrabold text-slate-900">Ordre des membres et bénéficiaires</h4>
                <ol className="space-y-2">
                  {selectedGroup.members.slice().sort((a, b) => a.turn - b.turn).map((member) => (
                    <li key={`${selectedGroup.id}-${member.turn}`} className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-950 text-xs font-extrabold text-amber-300">
                          #{member.turn}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-slate-800">{member.name}</p>
                          <p className="text-[10px] text-slate-500">{member.role}</p>
                        </div>
                      </div>
                      <span className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-bold ${statusStyles[member.status]}`}>
                        {member.status}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-800">
                <Clock3 className="h-4 w-4 shrink-0" />
                Prochaine échéance : {selectedGroup.nextDueDate} · dans {selectedGroup.daysLeft} jours
              </div>
              <p className="flex items-center gap-2 text-[11px] text-slate-500">
                <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                Les statuts affichés proviennent des données de démonstration.
              </p>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
