"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  CalendarDays,
  FileCheck2,
  KeyRound,
  MessageSquareWarning,
  Megaphone,
  PlusCircle,
  Users,
  RefreshCw,
} from "lucide-react";
import { getSupabaseBrowserClient } from "../../../lib/supabase/client";
import { formatCdf, useAppCurrency } from "../../../lib/preferences";

type DashboardTontine = { id: string; name: string; type: string; contribution_amount: number; currency: "CDF" | "USD"; frequency: string; max_members: number; status: string; role: "president" | "treasurer" | "member" };
type RotationSummary = { cycle_number: number; status: string; paid_turns: number; total_turns: number };
type ContributionSummaryRow = { status: string; amount: number; currency: "CDF" | "USD"; exchange_rate_cdf_per_usd: number | null; amount_cdf_equivalent: number | null };
type MembershipIdRow = { tontine_id: string; role: DashboardTontine["role"] };
type RotationTurnSummary = { id: string; status: string };
type GroupAnnouncement = { id: string; tontine_id: string; title: string; body: string; pinned: boolean; created_at: string; expires_at: string | null };
type AppLanguage = "fr" | "ln" | "sw";
const announcementTranslations: Record<AppLanguage, {
  heading: string; publish: string; groupLabel: string; titlePlaceholder: string;
  bodyPlaceholder: string; submit: string; submitting: string; empty: string;
  loadError: string; pinned: string; groupFallback: string; dateLocale: string;
}> = {
  fr: { heading: "Annonces des groupes", publish: "Publier une annonce", groupLabel: "Groupe concerné par l’annonce", titlePlaceholder: "Titre de l’annonce", bodyPlaceholder: "Écrivez une information pour les membres du groupe…", submit: "Publier pour les membres", submitting: "Publication…", empty: "Aucune annonce pour le moment dans vos groupes.", loadError: "Les annonces n’ont pas pu être chargées ou publiées :", pinned: "Épinglée", groupFallback: "Mon groupe", dateLocale: "fr-FR" },
  ln: { heading: "Mayebisi ya bituluku", publish: "Tinda liyebisi", groupLabel: "Etuluku oyo liyebisi etali", titlePlaceholder: "Motó ya liyebisi", bodyPlaceholder: "Komá nsango mpo na bato ya etuluku…", submit: "Tinda mpo na bato ya etuluku", submitting: "Ezali kotinda…", empty: "Mayebisi ezali naino te na bituluku na yo.", loadError: "Tokoki te kozwa to kotinda mayebisi :", pinned: "Etalisami liboso", groupFallback: "Etuluku na ngai", dateLocale: "fr-FR" },
  sw: { heading: "Matangazo ya vikundi", publish: "Chapisha tangazo", groupLabel: "Kikundi kinachohusika", titlePlaceholder: "Kichwa cha tangazo", bodyPlaceholder: "Andika ujumbe kwa wanachama wa kikundi…", submit: "Chapisha kwa wanachama", submitting: "Inachapisha…", empty: "Hakuna tangazo linalotumika katika vikundi vyako kwa sasa.", loadError: "Matangazo hayakuweza kupakiwa au kuchapishwa:", pinned: "Limebandikwa", groupFallback: "Kikundi changu", dateLocale: "sw-CD" },
};
const moneyLabel = (amount: number, currencyCode: "CDF" | "USD") =>
  new Intl.NumberFormat("fr-FR", { style: "currency", currency: currencyCode, maximumFractionDigits: currencyCode === "CDF" ? 0 : 2 }).format(amount);
const frequencyLabel: Record<string, string> = {
  daily: "Quotidienne",
  weekly: "Hebdomadaire",
  biweekly: "Toutes les deux semaines",
  monthly: "Mensuelle",
};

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
  const [rotationSummaries, setRotationSummaries] = useState<Record<string, RotationSummary>>({});
  const [confirmedTotalCdf, setConfirmedTotalCdf] = useState(0);
  const [pendingTotalCdf, setPendingTotalCdf] = useState(0);
  const [profileName, setProfileName] = useState("Membre");
  const currency = useAppCurrency();
  const [tontinesLoading, setTontinesLoading] = useState(true);
  const [tontinesError, setTontinesError] = useState("");
  const [announcements, setAnnouncements] = useState<GroupAnnouncement[]>([]);
  const [announcementsError, setAnnouncementsError] = useState("");
  const [announcementTitle, setAnnouncementTitle] = useState("");
  const [announcementBody, setAnnouncementBody] = useState("");
  const [announcementTontineId, setAnnouncementTontineId] = useState("");
  const [announcementSaving, setAnnouncementSaving] = useState(false);
  const [language, setLanguage] = useState<AppLanguage>("fr");
  const announcementCopy = announcementTranslations[language];

  const loadMyTontines = useCallback(async () => {
    setTontinesLoading(true);
    setTontinesError("");
    try {
      const supabase = getSupabaseBrowserClient();
      const { data: auth, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;
      if (!auth.user) throw new Error("Votre session a expiré. Reconnectez-vous.");

      // First fetch the caller's active memberships, then their tontines.
      // Avoid a nested PostgREST relationship that can fail on schema-cache issues.
      const { data: membershipData, error: membershipError } = await supabase
        .from("tontine_members")
        .select("tontine_id,role")
        .eq("user_id", auth.user.id)
        .eq("status", "active")
        .order("joined_at", { ascending: false });
      if (membershipError) throw membershipError;

      const memberships = (membershipData ?? []) as MembershipIdRow[];
      const roleByTontine = new Map(memberships.map((membership) => [membership.tontine_id, membership.role]));
      const tontineIds = memberships.map((membership) => membership.tontine_id);
      let groups: DashboardTontine[] = [];
      if (tontineIds.length > 0) {
        const { data: tontineData, error: tontineError } = await supabase
          .from("tontines")
          .select("id,name,type,contribution_amount,currency,frequency,max_members,status")
          .in("id", tontineIds);
        if (tontineError) throw tontineError;
        groups = (tontineData ?? []).map((tontine) => ({
          ...tontine,
          role: roleByTontine.get(tontine.id) ?? "member",
        })) as DashboardTontine[];
      }
      setMyTontines(groups);

      // Group announcements are a secondary feed: never let its failure hide tontines.
      setAnnouncementsError("");
      if (tontineIds.length > 0) {
        const { data: announcementData, error: announcementError } = await supabase
          .from("tontine_announcements")
          .select("id,tontine_id,title,body,pinned,created_at,expires_at")
          .in("tontine_id", tontineIds)
          .order("pinned", { ascending: false })
          .order("created_at", { ascending: false })
          .limit(8);
        if (announcementError) {
          setAnnouncementsError(announcementError.message);
          setAnnouncements([]);
        } else {
          const now = Date.now();
          setAnnouncements(((announcementData ?? []) as GroupAnnouncement[]).filter((item) => !item.expires_at || new Date(item.expires_at).getTime() > now));
        }
      } else {
        setAnnouncements([]);
      }

      // Dashboard summaries are secondary: failures here must not hide the tontines.
      const { data: profile } = await supabase.from("profiles")
        .select("display_name").eq("id", auth.user.id).maybeSingle();
      setProfileName(profile?.display_name || auth.user.phone || "Membre");

      const { data: contributions } = await supabase.from("contributions")
        .select("status,amount,currency,exchange_rate_cdf_per_usd,amount_cdf_equivalent")
        .eq("user_id", auth.user.id);
      const contributionRows = (contributions ?? []) as ContributionSummaryRow[];
      const toCdf = (row: ContributionSummaryRow) => Number(row.amount_cdf_equivalent ?? (row.currency === "USD" ? Number(row.amount) * Number(row.exchange_rate_cdf_per_usd ?? 2850) : row.amount));
      setConfirmedTotalCdf(contributionRows.filter((row) => row.status === "confirmed").reduce((sum, row) => sum + toCdf(row), 0));
      setPendingTotalCdf(contributionRows.filter((row) => row.status === "declared" || row.status === "pending").reduce((sum, row) => sum + toCdf(row), 0));

      const counts: Record<string, number> = {};
      await Promise.all(groups.map(async (group) => {
        const { count } = await supabase.from("tontine_members")
          .select("id", { count: "exact", head: true })
          .eq("tontine_id", group.id).eq("status", "active");
        counts[group.id] = count ?? 0;
      }));
      setMemberCounts(counts);

      const rotations: Record<string, RotationSummary> = {};
      await Promise.all(groups.filter((group) => group.type === "rotative").map(async (group) => {
        const { data: rotation } = await supabase.from("tontine_rotations")
          .select("cycle_number,status,turns:tontine_rotation_turns!tontine_rotation_turns_rotation_id_fkey(id,status)")
          .eq("tontine_id", group.id).order("cycle_number", { ascending: false }).limit(1).maybeSingle();
        if (rotation) {
          const turns = (rotation.turns ?? []) as RotationTurnSummary[];
          rotations[group.id] = { cycle_number: rotation.cycle_number, status: rotation.status, paid_turns: turns.filter((turn) => turn.status === "paid").length, total_turns: turns.length };
        }
      }));
      setRotationSummaries(rotations);
    } catch (error) {
      const details = error && typeof error === "object" ? error as { message?: unknown; code?: unknown; hint?: unknown } : null;
      const message = typeof details?.message === "string" ? details.message : error instanceof Error ? error.message : "Erreur inconnue";
      const code = typeof details?.code === "string" ? ` (${details.code})` : "";
      const hint = typeof details?.hint === "string" && details.hint.trim() ? ` — ${details.hint}` : "";
      setTontinesError(`Impossible de charger vos tontines : ${message}${code}${hint}`);
      setMyTontines([]);
      setMemberCounts({});
      setRotationSummaries({});
    } finally {
      setTontinesLoading(false);
    }
  }, []);

  const publishableTontines = myTontines.filter((group) => group.role === "president" || group.role === "treasurer");
  const selectedAnnouncementTontineId = announcementTontineId || publishableTontines[0]?.id || "";

  const handlePublishAnnouncement = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedAnnouncementTontineId || announcementTitle.trim().length < 3 || !announcementBody.trim()) return;
    setAnnouncementSaving(true);
    setAnnouncementsError("");
    try {
      const supabase = getSupabaseBrowserClient();
      const { data: auth, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;
      if (!auth.user) throw new Error("Votre session a expiré. Reconnectez-vous.");
      const { error } = await supabase.from("tontine_announcements").insert({
        tontine_id: selectedAnnouncementTontineId,
        author_id: auth.user.id,
        title: announcementTitle.trim(),
        body: announcementBody.trim(),
      });
      if (error) throw error;
      setAnnouncementTitle("");
      setAnnouncementBody("");
      await loadMyTontines();
    } catch (error) {
      setAnnouncementsError(error instanceof Error ? error.message : "Impossible de publier cette annonce.");
    } finally {
      setAnnouncementSaving(false);
    }
  };

  useEffect(() => {
    void loadMyTontines();
    const updateLanguage = (value?: string) => {
      const stored = value ?? window.localStorage.getItem("tontine-language") ?? "fr";
      setLanguage(stored === "ln" || stored === "sw" ? stored : "fr");
    };
    updateLanguage();
    const onLanguageChange = (event: Event) => updateLanguage((event as CustomEvent<string>).detail);
    window.addEventListener("tontine:language-change", onLanguageChange);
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
      window.removeEventListener("tontine:language-change", onLanguageChange);
    };
  }, [loadMyTontines]);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p id="member-greeting" className="text-xs font-medium text-slate-500">
            Mbote, Bienvenue 👋
          </p>
          <h2 className="text-xl font-extrabold text-slate-900">{profileName}</h2>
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
            <span className="text-xs font-semibold text-slate-600">Compte membre</span>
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
            <h3 className="mt-1 text-3xl font-extrabold tracking-tight">{formatCdf(confirmedTotalCdf, currency)}</h3>
            <p className="mt-0.5 text-[11px] text-emerald-200/80">
              Argent vérifié par le trésorier
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-black/20 p-3.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
              Déclarées / En attente de validation
            </span>
            <p className="mt-0.5 text-xl font-extrabold text-white">{formatCdf(pendingTotalCdf, currency)}</p>
            <p className="mt-0.5 text-[11px] text-emerald-100/80">
              Non comptabilisé comme confirmé
            </p>
          </div>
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
          onClick={() => window.switchSubView?.("membre", "membres")}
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
              const rotation = rotationSummaries[group.id];
              const rotationPercent = rotation?.total_turns ? Math.round((rotation.paid_turns / rotation.total_turns) * 100) : 0;
              const capacityPercent = group.max_members > 0 ? Math.min(100, Math.round((count / group.max_members) * 100)) : 0;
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
                  {group.type === "rotative" ? <>
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>{rotation ? `Cycle #${rotation.cycle_number} · tours payés` : "Rotation non démarrée"}</span>
                      <strong className="text-slate-700">{rotation ? `${rotation.paid_turns}/${rotation.total_turns}` : "—"}</strong>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-emerald-600 transition-all" style={{ width: rotationPercent + "%" }} />
                    </div>
                    <p className="text-right text-[10px] font-semibold text-emerald-700">{rotation ? `${rotationPercent}% de la rotation payée` : `${count} / ${group.max_members} membres inscrits`}</p>
                  </> : <>
                    <div className="flex items-center justify-between text-[11px] text-slate-500"><span>Membres inscrits</span><strong className="text-slate-700">{count} / {group.max_members}</strong></div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-emerald-600 transition-all" style={{ width: capacityPercent + "%" }} /></div>
                    <p className="text-right text-[10px] font-semibold text-emerald-700">{capacityPercent}% de capacité remplie</p>
                  </>}
                </article>
              );
            })}
            {myTontines.length > 3 && <p className="text-center text-[11px] text-slate-500">Affichage de 3 tontines sur {myTontines.length}. <button type="button" onClick={() => window.switchSubView?.("membre", "tontines")} className="font-bold text-emerald-700 underline">Voir toutes</button></p>}
          </div>
        </div>
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-bold text-slate-900">{announcementCopy.heading}</h3>
            <Megaphone className="h-4 w-4 text-emerald-700" />
          </div>
          {publishableTontines.length > 0 && (
            <form onSubmit={handlePublishAnnouncement} className="space-y-2 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-3">
              <p className="text-xs font-bold text-emerald-900">{announcementCopy.publish}</p>
              <select
                aria-label={announcementCopy.groupLabel}
                value={selectedAnnouncementTontineId}
                onChange={(event) => setAnnouncementTontineId(event.target.value)}
                className="w-full rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs text-slate-700"
              >
                {publishableTontines.map((group) => <option key={group.id} value={group.id}>{group.name}</option>)}
              </select>
              <input
                aria-label="Titre de l’annonce"
                value={announcementTitle}
                onChange={(event) => setAnnouncementTitle(event.target.value)}
                maxLength={120}
                minLength={3}
                required
                placeholder={announcementCopy.titlePlaceholder}
                className="w-full rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400"
              />
              <textarea
                aria-label="Message de l’annonce"
                value={announcementBody}
                onChange={(event) => setAnnouncementBody(event.target.value)}
                maxLength={3000}
                required
                rows={3}
                placeholder={announcementCopy.bodyPlaceholder}
                className="w-full resize-y rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400"
              />
              <button type="submit" disabled={announcementSaving || announcementTitle.trim().length < 3 || !announcementBody.trim()} className="w-full rounded-xl bg-emerald-700 px-3 py-2 text-xs font-bold text-white disabled:cursor-not-allowed disabled:opacity-50">
                {announcementSaving ? announcementCopy.submitting : announcementCopy.submit}
              </button>
            </form>
          )}
          {announcementsError ? (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
              {announcementCopy.loadError} {announcementsError}
            </div>
          ) : announcements.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-4 text-xs text-slate-500">
              Aucune annonce active dans vos groupes pour le moment.
            </div>
          ) : (
            <div className="space-y-2">
              {announcements.slice(0, 5).map((announcement) => {
                const groupName = myTontines.find((group) => group.id === announcement.tontine_id)?.name ?? announcementCopy.groupFallback;
                return (
                  <article key={announcement.id} className="rounded-2xl border border-slate-200 bg-white p-3.5">
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <span className="truncate text-[10px] font-bold uppercase tracking-wide text-emerald-700">{groupName}</span>
                      {announcement.pinned && <span className="shrink-0 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800">{announcementCopy.pinned}</span>}
                    </div>
                    <h4 className="text-sm font-bold text-slate-900">{announcement.title}</h4>
                    <p className="mt-1 whitespace-pre-wrap break-words text-xs leading-relaxed text-slate-600">{announcement.body}</p>
                    <p className="mt-2 text-[10px] text-slate-400">{new Intl.DateTimeFormat(announcementCopy.dateLocale, { dateStyle: "medium" }).format(new Date(announcement.created_at))}</p>
                  </article>
                );
              })}
            </div>
          )}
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
