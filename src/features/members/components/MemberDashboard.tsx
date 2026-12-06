"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CalendarDays,
  FileCheck2,
  KeyRound,
  MessageSquareWarning,
  PlusCircle,
  Trophy,
  Users,
  RefreshCw,
} from "lucide-react";
import { getSupabaseBrowserClient } from "../../../lib/supabase/client";

declare global {
  interface Window {
    openModal?: (id: string) => void;
    switchSubView?: (space: string, viewId: string) => void;
    initializeTontineLegacy?: () => void;
  }
}

/** Tableau de bord membre converti en JSX natif, en conservant les points d'intégration historiques. */

export function MemberDashboard() {
  const [myTontines, setMyTontines] = useState<DashboardTontine[]>([]);
  const [memberCounts, setMemberCounts] = useState<Record<string, number>>({});
  const [tontinesLoading, setTontinesLoading] = useState(true);
  const [tontinesError, setTontinesError] = useState("");

  const loadMyTontines = useCallback(async () => {
    setTontinesLoading(true);
    setTontinesError("");
    try {
      const supabase = getSupabaseBrowserClient();
      const { data: auth, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;
      if (!auth.user) throw new Error("Votre session a expiré. Reconnectez-vous.");
      const { data, error } = await supabase.from("tontine_members")
        .select("role,tontine:tontines(id,name,type,contribution_amount,currency,frequency,max_members,status)")
        .eq("user_id", auth.user.id).eq("status", "active").order("joined_at", { ascending: false });
      if (error) throw error;
      const groups = (data ?? []).filter((row: any) => row.tontine)
        .map((row: any) => ({ ...row.tontine, role: row.role })) as DashboardTontine[];
      setMyTontines(groups);
      const counts: Record<string, number> = {};
      await Promise.all(groups.map(async (group) => {
        const { count, error: countError } = await supabase.from("tontine_members")
          .select("id", { count: "exact", head: true })
          .eq("tontine_id", group.id).eq("status", "active");
        if (countError) throw countError;
        counts[group.id] = count ?? 0;
      }));
      setMemberCounts(counts);
    } catch (error) {
      setTontinesError(error instanceof Error ? error.message : "Impossible de charger vos tontines.");
      setMyTontines([]);
      setMemberCounts({});
    } finally { setTontinesLoading(false); }
  }, []);

  useEffect(() => {
    void import("../../../app/legacy-runtime").then(() => window.initializeTontineLegacy?.());
    void loadMyTontines();
    const onGroupsUpdated = () => { void loadMyTontines(); };
    const onNavigation = (event: Event) => {
      const detail = (event as CustomEvent<{ view?: string }>).detail;
      if (detail?.view === "accueil") void loadMyTontines();
    };
    window.addEventListener("tontine:groups-updated", onGroupsUpdated);
    window.addEventListener("tontine:navigation-change", onNavigation);
    return () => {
      window.removeEventListener("tontine:groups-updated", onGroupsUpdated);
      window.removeEventListener("tontine:navigation-change", onNavigation);
    };
  }, [loadMyTontines]);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p id="member-greeting" className="text-xs font-medium text-slate-500">
            Mbote, Bienvenue 👋
          </p>
          <h2 id="member-display-name" className="text-xl font-extrabold text-slate-900">
            Patrick Mukendi
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.switchSubView?.("membre", "tontines")}
            className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <KeyRound className="h-3.5 w-3.5 text-emerald-700" />
            Rejoindre (Code)
          </button>
          <div className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span id="member-city-label" className="text-xs font-semibold text-slate-600">
              Kinshasa, RDC
            </span>
          </div>
        </div>
      </div>

      <div className="emerald-gradient relative overflow-hidden rounded-3xl p-5 text-white shadow-xl shadow-emerald-950/20 sm:p-6">
        <div className="pointer-events-none absolute -right-8 -top-8 h-40 w-40 rounded-full bg-white/5" />
        <div className="pointer-events-none absolute -bottom-10 -left-6 h-32 w-32 rounded-full bg-amber-400/10" />
        <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-200">
              Cotisations confirmées (validées)
            </span>
            <h3 id="member-confirmed-total" className="mt-1 text-3xl font-extrabold tracking-tight">
              0 CDF
            </h3>
            <p className="mt-0.5 text-[11px] text-emerald-200/80">
              Argent vérifié par le trésorier
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-black/20 p-3.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
              Déclarées / En attente de validation
            </span>
            <p id="member-pending-total" className="mt-0.5 text-xl font-extrabold text-white">
              0 CDF
            </p>
            <p className="mt-0.5 text-[11px] text-emerald-100/80">
              Non comptabilisé comme confirmé
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/10 p-3.5 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <div className="gold-gradient flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-emerald-950 shadow-md">
              <Trophy className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-medium text-emerald-200">
                Prochain tour (Tontine Likelemba Famille)
              </p>
              <p className="text-sm font-bold text-white">
                Sarah Kabongo <span className="text-xs font-normal text-amber-300">(Tour #4)</span>
              </p>
            </div>
          </div>
          <span className="shrink-0 rounded-lg border border-amber-400/30 bg-amber-400/20 px-2.5 py-1 text-xs font-bold text-amber-300">
            J - 4
          </span>
        </div>
      </div>

      <div className="space-y-3 rounded-3xl border border-slate-200/80 bg-white p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-extrabold text-slate-900">
            Comprendre les 5 statuts d&apos;une cotisation
          </h3>
          <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
            Règle de transparence
          </span>
        </div>
        <p className="text-xs text-slate-500">
          Une cotisation en attente n&apos;est <strong>jamais</strong> affichée comme de l&apos;argent déjà confirmé.
        </p>
        <div className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-5">
          <StatusCard title="1. Déclarée" description="Soumise avec justificatif." color="sky" />
          <StatusCard title="2. En attente" description="Vérification trésorier." color="amber" />
          <StatusCard title="3. Confirmée" description="Validée et encaissée." color="emerald" />
          <StatusCard title="4. Rejetée" description="Refusée avec motif." color="rose" />
          <StatusCard title="5. En retard" description="Échéance dépassée." color="red" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <QuickAction
          label="Créer une tontine"
          icon={<PlusCircle className="h-5 w-5" />}
          iconClass="bg-emerald-100 text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white"
          onClick={() => window.switchSubView?.("membre", "tontines")}
        />
        <QuickAction
          label="Déclarer cotisation"
          icon={<FileCheck2 className="h-5 w-5" />}
          iconClass="bg-amber-100 text-amber-600 group-hover:bg-amber-500 group-hover:text-white"
          onClick={() => window.switchSubView?.("membre", "cotiser")}
        />
        <QuickAction
          label="Échéances & Tours"
          icon={<CalendarDays className="h-5 w-5" />}
          iconClass="bg-slate-100 text-slate-700 group-hover:bg-slate-800 group-hover:text-white"
          onClick={() => window.switchSubView?.("membre", "echeances")}
        />
        <QuickAction
          label="Réclamation"
          icon={<MessageSquareWarning className="h-5 w-5" />}
          iconClass="bg-rose-100 text-rose-700 group-hover:bg-rose-600 group-hover:text-white"
          onClick={() => window.openModal?.("claim-modal")}
        />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">Mes Tontines & Cotisations</h3>
            <button
              type="button"
              onClick={() => window.switchSubView?.("membre", "tontines")}
              className="text-xs font-bold text-emerald-700 hover:underline"
            >
              Voir tout
            </button>
          </div>
          
          <div className="space-y-3">
            {tontinesLoading ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-xs text-slate-500">Chargement de vos tontines réelles…</div>
            ) : tontinesError ? (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800">
                {tontinesError}
                <button type="button" onClick={() => void loadMyTontines()} className="ml-2 inline-flex items-center gap-1 font-bold underline"><RefreshCw className="h-3 w-3" /> Réessayer</button>
              </div>
            ) : myTontines.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center">
                <Users className="mx-auto h-7 w-7 text-slate-300" />
                <p className="mt-2 text-xs font-bold text-slate-700">Aucune tontine pour le moment</p>
                <p className="mt-1 text-[11px] text-slate-500">Créez une tontine ou envoyez une demande avec un code d’invitation pour la retrouver ici.</p>
              </div>
            ) : myTontines.slice(0, 3).map((group) => {
              const count = memberCounts[group.id] ?? 0;
              const percent = group.max_members > 0 ? Math.min(100, Math.round((count / group.max_members) * 100)) : 0;
              const roleLabel = group.role === "president" ? "Président" : group.role === "treasurer" ? "Trésorier" : "Membre";
              return (
                <article key={group.id} className="space-y-2.5 rounded-2xl border border-slate-200/80 bg-white p-4 transition-colors hover:border-emerald-300">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold uppercase text-emerald-700">{group.type === "rotative" ? "Likelemba / rotative" : group.type}</span>
                      <h4 className="mt-1 truncate text-sm font-bold text-slate-900">{group.name}</h4>
                      <p className="mt-1 text-xs text-slate-500">{moneyLabel(Number(group.contribution_amount), group.currency)} / {frequencyLabel[group.frequency]}</p>
                    </div>
                    <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-800">{roleLabel}</span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>Membres inscrits</span><strong className="text-slate-700">{count} / {group.max_members}</strong>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-emerald-600 transition-all" style={{ width: percent + "%" }} />
                  </div>
                  <p className="text-right text-[10px] font-semibold text-emerald-700">{percent}% de capacité remplie</p>
                </article>
              );
            })}
            {myTontines.length > 3 && <p className="text-center text-[11px] text-slate-500">Affichage de 3 tontines sur {myTontines.length}. <button type="button" onClick={() => window.switchSubView?.("membre", "tontines")} className="font-bold text-emerald-700 underline">Voir toutes</button></p>}
          </div>
        </div>
        <div className="space-y-3">
          <h3 className="text-base font-bold text-slate-900">Annonces des groupes</h3>
          <div id="announcements-list" className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-4" />
        </div>
      </div>
    </div>
  );
}

function StatusCard({
  title,
  description,
  color,
}: {
  title: string;
  description: string;
  color: "sky" | "amber" | "emerald" | "rose" | "red";
}) {
  const styles = {
    sky: "border-sky-200/70 bg-sky-50 text-sky-800",
    amber: "border-amber-200/70 bg-amber-50 text-amber-800",
    emerald: "border-emerald-200/70 bg-emerald-50 text-emerald-800",
    rose: "border-rose-200/70 bg-rose-50 text-rose-800",
    red: "border-red-200/70 bg-red-50 text-red-800",
  }[color];

  return (
    <div className={`rounded-xl border p-2.5 ${styles}`}>
      <span className="block font-bold">{title}</span>
      <span className="text-[11px] opacity-90">{description}</span>
    </div>
  );
}

function QuickAction({
  label,
  icon,
  iconClass,
  onClick,
}: {
  label: string;
  icon: React.ReactNode;
  iconClass: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex flex-col items-center justify-center gap-2 rounded-2xl border border-slate-200/80 bg-white p-3.5 transition-all hover:border-emerald-200 hover:bg-emerald-50/60 active:scale-95"
    >
      <span className={`flex h-10 w-10 items-center justify-center rounded-xl transition-colors ${iconClass}`}>
        {icon}
      </span>
      <span className="text-center text-xs font-bold text-slate-700">{label}</span>
    </button>
  );
}
