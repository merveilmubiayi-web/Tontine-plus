"use client";

import { useEffect, useState } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  Database,
  FileText,
  LoaderCircle,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Users,
  Wallet,
} from "lucide-react";
import { getSupabaseBrowserClient } from "../../../lib/supabase/client";

type GateState = "checking" | "denied" | "verified";
type AdminView =
  | "admin-overview"
  | "admin-users"
  | "admin-groups"
  | "admin-claims"
  | "admin-audit"
  | "admin-settings";

type AdminEvent = { event_type: string; created_at: string };
type Overview = {
  generated_at: string;
  users_total: number;
  tontines_total: number;
  tontines_active: number;
  members_active: number;
  contributions_total: number;
  contributions_confirmed: number;
  contributions_pending: number;
  contributions_rejected: number;
  contributions_late: number;
  confirmed_volume_cdf_equivalent: number;
  join_requests_pending: number;
  claims_open: number;
  rotations_active: number;
  announcements_total: number;
  transactions_total: number;
  recent_admin_events: AdminEvent[];
};

const numberFormat = new Intl.NumberFormat("fr-FR");
const cdfFormat = new Intl.NumberFormat("fr-CD", { maximumFractionDigits: 0 });

function Metric({
  label,
  value,
  detail,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  detail?: string;
  icon: typeof Users;
}) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-slate-500">{label}</p>
          <p className="mt-2 text-2xl font-black tracking-tight text-slate-950 tabular-nums">{value}</p>
          {detail ? <p className="mt-1 text-[11px] text-slate-500">{detail}</p> : null}
        </div>
        <span className="rounded-xl bg-emerald-50 p-2 text-emerald-800">
          <Icon className="h-5 w-5" />
        </span>
      </div>
    </article>
  );
}

function SectionTitle({ title, description }: { title: string; description: string }) {
  return (
    <div>
      <h2 className="text-lg font-black text-slate-950">{title}</h2>
      <p className="mt-1 text-sm text-slate-600">{description}</p>
    </div>
  );
}

export function AdminWorkspaceView({ view = "admin-overview" }: { view?: AdminView }) {
  const [gate, setGate] = useState<GateState>("checking");
  const [overview, setOverview] = useState<Overview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;

    const loadOverview = async () => {
      setLoading(true);
      setError("");
      try {
        const { data, error: sessionError } = await getSupabaseBrowserClient().auth.getSession();
        if (!active) return;
        if (sessionError || !data.session) {
          setGate("denied");
          setLoading(false);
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
          setLoading(false);
          return;
        }

        const access = (await response.json()) as { authorized?: unknown };
        if (access.authorized !== true) {
          setGate("denied");
          setLoading(false);
          return;
        }
        setGate("verified");

        const overviewResponse = await fetch("/api/platform-admin/overview", {
          method: "GET",
          headers: { Authorization: `Bearer ${data.session.access_token}` },
          cache: "no-store",
        });
        if (!active) return;
        if (!overviewResponse.ok) {
          setError("Les statistiques globales ne sont pas disponibles pour le moment.");
          setLoading(false);
          return;
        }
        const payload = (await overviewResponse.json()) as { overview?: Overview };
        if (!payload.overview || typeof payload.overview !== "object") {
          setError("La réponse du tableau de bord est invalide.");
          setLoading(false);
          return;
        }
        setOverview(payload.overview);
      } catch {
        if (active) {
          setGate((current) => current === "checking" ? "denied" : current);
          setError("Impossible de charger les données réelles de la plateforme.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadOverview();
    return () => {
      active = false;
    };
  }, [refreshKey]);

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
          Votre session ne possède pas les autorisations requises. Les données globales et les paramètres de la plateforme restent inaccessibles.
        </p>
      </section>
    );
  }

  if (loading && !overview) {
    return (
      <section className="flex items-center gap-3 rounded-3xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
        <LoaderCircle className="h-5 w-5 animate-spin text-emerald-700" />
        Chargement des indicateurs réels de TONTINE PLUS…
      </section>
    );
  }

  if (!overview) {
    return (
      <section className="space-y-3 rounded-3xl border border-amber-200 bg-white p-5" role="alert">
        <p className="font-bold text-slate-900">Console vérifiée, données indisponibles</p>
        <p className="text-sm text-slate-600">{error || "Aucune statistique n’a été reçue."}</p>
        <button onClick={() => setRefreshKey((value) => value + 1)} className="rounded-xl bg-emerald-800 px-4 py-2 text-sm font-bold text-white">
          Réessayer
        </button>
      </section>
    );
  }

  const events = Array.isArray(overview.recent_admin_events) ? overview.recent_admin_events : [];
  const titleByView: Record<AdminView, { title: string; description: string }> = {
    "admin-overview": { title: "Vue générale 360°", description: "Indicateurs consolidés issus des tables réelles de la plateforme. Consultation uniquement." },
    "admin-users": { title: "Comptes et communauté", description: "Vue globale des comptes inscrits et des membres actifs, sans accès aux mots de passe ni aux facteurs MFA." },
    "admin-groups": { title: "Tontines et opérations", description: "État des groupes, des membres actifs et des rotations, sans intervenir dans les fonds des groupes." },
    "admin-claims": { title: "Demandes et réclamations", description: "Suivi agrégé des demandes d’adhésion et des réclamations ouvertes." },
    "admin-audit": { title: "Journal de sécurité", description: "Événements de consultation de la console Super Administrateur enregistrés dans le schéma privé." },
    "admin-settings": { title: "Sécurité et paramètres", description: "État des protections d’accès et périmètre des responsabilités de l’administration générale." },
  };
  const heading = titleByView[view];

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3 rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-950 to-emerald-800 p-5 text-white shadow-sm sm:p-6">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-emerald-200">
            <ShieldCheck className="h-4 w-4" /> Super Administrateur • Accès AAL2
          </div>
          <h1 className="mt-3 text-2xl font-black tracking-tight sm:text-3xl">{heading.title}</h1>
          <p className="mt-2 text-sm leading-relaxed text-emerald-100">{heading.description}</p>
        </div>
        <button
          onClick={() => setRefreshKey((value) => value + 1)}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-xs font-bold text-white hover:bg-white/20 disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Actualiser
        </button>
      </header>

      {error ? <p role="alert" className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">{error}</p> : null}

      {view === "admin-overview" || view === "admin-users" ? (
        <section className="space-y-3">
          <SectionTitle title="Comptes et participation" description="Données globales calculées depuis les profils et adhésions enregistrés." />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Metric label="Comptes inscrits" value={numberFormat.format(overview.users_total)} detail="Profils enregistrés" icon={Users} />
            <Metric label="Membres actifs" value={numberFormat.format(overview.members_active)} detail="Adhésions actives aux tontines" icon={CheckCircle2} />
            <Metric label="Demandes en attente" value={numberFormat.format(overview.join_requests_pending)} detail="À traiter par les responsables de groupe" icon={Clock3} />
            <Metric label="Réclamations ouvertes" value={numberFormat.format(overview.claims_open)} detail="Suivi global, traitement par groupe" icon={AlertTriangle} />
          </div>
        </section>
      ) : null}

      {view === "admin-overview" || view === "admin-groups" ? (
        <section className="space-y-3">
          <SectionTitle title="Activité des tontines" description="Les responsables de chaque tontine conservent la gestion de leur groupe et de leurs fonds." />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Metric label="Tontines créées" value={numberFormat.format(overview.tontines_total)} icon={Database} />
            <Metric label="Tontines actives" value={numberFormat.format(overview.tontines_active)} icon={Activity} />
            <Metric label="Rotations actives ou en pause" value={numberFormat.format(overview.rotations_active)} icon={RefreshCw} />
            <Metric label="Annonces publiées" value={numberFormat.format(overview.announcements_total)} icon={FileText} />
          </div>
        </section>
      ) : null}

      {view === "admin-overview" || view === "admin-claims" ? (
        <section className="space-y-3">
          <SectionTitle title="Cotisations et réclamations" description="Une cotisation en attente n’est jamais comptée comme confirmée." />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Metric label="Cotisations déclarées" value={numberFormat.format(overview.contributions_total)} icon={Wallet} />
            <Metric label="Confirmées" value={numberFormat.format(overview.contributions_confirmed)} icon={CheckCircle2} />
            <Metric label="En attente" value={numberFormat.format(overview.contributions_pending)} icon={Clock3} />
            <Metric label="Rejetées / en retard" value={numberFormat.format(overview.contributions_rejected + overview.contributions_late)} icon={AlertTriangle} />
          </div>
          <article className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
              <CircleDollarSign className="h-4 w-4 text-emerald-700" /> Volume de cotisations confirmées (équivalent CDF)
            </div>
            <p className="mt-2 text-2xl font-black tabular-nums text-slate-950">{cdfFormat.format(Number(overview.confirmed_volume_cdf_equivalent) || 0)} CDF</p>
            <p className="mt-1 text-xs text-slate-500">Indicateur agrégé uniquement. Le Super Administrateur ne reçoit aucun pouvoir de transfert ou de décaissement.</p>
          </article>
        </section>
      ) : null}

      {view === "admin-overview" || view === "admin-audit" ? (
        <section className="space-y-3">
          <SectionTitle title="Journal d’activité administrative" description="Les consultations de cette console sont consignées. Les événements affichés proviennent du journal privé." />
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            {events.length ? events.map((event, index) => (
              <div key={`${event.event_type}-${event.created_at}-${index}`} className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-3 last:border-0">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                  <ShieldCheck className="h-4 w-4 text-emerald-700" /> {event.event_type === "platform_overview_viewed" ? "Consultation de la vue générale" : event.event_type}
                </div>
                <time className="text-xs text-slate-500">{new Date(event.created_at).toLocaleString("fr-FR")}</time>
              </div>
            )) : <p className="p-4 text-sm text-slate-500">Aucun événement enregistré.</p>}
          </div>
        </section>
      ) : null}

      {view === "admin-settings" ? (
        <section className="grid gap-3 md:grid-cols-2">
          <article className="rounded-2xl border border-emerald-200 bg-white p-4">
            <div className="flex items-center gap-2 font-bold text-emerald-900"><ShieldCheck className="h-5 w-5" /> Authentification renforcée</div>
            <p className="mt-2 text-sm text-slate-600">L’accès à cette console exige une identité explicitement autorisée et une session AAL2 confirmée par Supabase Auth.</p>
          </article>
          <article className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-2 font-bold text-slate-900"><Database className="h-5 w-5" /> Séparation des responsabilités</div>
            <p className="mt-2 text-sm text-slate-600">L’administration générale supervise la plateforme. Elle ne valide pas les cotisations, ne détient pas les fonds et ne réalise aucun décaissement pour les tontines.</p>
          </article>
          <article className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-2 font-bold text-slate-900"><Wallet className="h-5 w-5" /> Indicateurs financiers</div>
            <p className="mt-2 text-sm text-slate-600">Seuls des totaux consolidés en équivalent CDF sont affichés. Les opérations individuelles restent dans l’espace de chaque tontine.</p>
          </article>
          <article className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
            <div className="flex items-center gap-2 font-bold text-amber-950"><AlertTriangle className="h-5 w-5" /> Contrôle encore requis</div>
            <p className="mt-2 text-sm text-amber-900">La protection contre les mots de passe compromis reste à activer dans les paramètres Auth de Supabase. Les tests avec de vrais comptes membre et président restent nécessaires.</p>
          </article>
        </section>
      ) : null}

      <footer className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
        <span>Source : base Supabase de production connectée • aucune donnée de démonstration</span>
        <span>Mis à jour : {new Date(overview.generated_at).toLocaleString("fr-FR")}</span>
      </footer>
    </div>
  );
}
