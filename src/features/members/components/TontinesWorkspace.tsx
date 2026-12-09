"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, Copy, Plus, RefreshCw, Users, KeyRound } from "lucide-react";
import { getSupabaseBrowserClient } from "../../../lib/supabase/client";

type Tontine = {
  id: string;
  name: string;
  type: string;
  description: string | null;
  objective: string | null;
  contribution_amount: number;
  currency: "CDF" | "USD";
  exchange_rate_cdf_per_usd?: number;
  frequency: "daily" | "weekly" | "biweekly" | "monthly";
  max_members: number;
  start_date: string | null;
  invite_code: string;
  status: string;
};

type MembershipRow = { role: "president" | "treasurer" | "member"; tontine: Tontine | null };
type MembershipIdRow = { tontine_id: string; role: MembershipRow["role"] };
type MyJoinRequest = { id: string; tontine_id: string; status: "pending" | "accepted" | "rejected" | "cancelled"; message: string | null; decision_reason: string | null; created_at: string; decided_at: string | null; tontine: { name: string } | null };
type InviteInfo = Omit<Tontine, "invite_code"> & { active_members: number };

const formatGroupAmount = (amount: number, currencyCode: "CDF" | "USD") => new Intl.NumberFormat("fr-FR", { style: "currency", currency: currencyCode, maximumFractionDigits: currencyCode === "CDF" ? 0 : 2 }).format(amount);

const frequencyLabels: Record<Tontine["frequency"], string> = {
  daily: "Quotidienne",
  weekly: "Hebdomadaire",
  biweekly: "Toutes les deux semaines",
  monthly: "Mensuelle",
};

const typeLabels: Record<string, string> = {
  rotative: "Likelemba / rotative",
  epargne: "Épargne",
  solidarite: "Solidarité",
  autre: "Autre",
};

export function TontinesWorkspace() {
  const [groups, setGroups] = useState<MembershipRow[]>([]);
  const [myJoinRequests, setMyJoinRequests] = useState<MyJoinRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const [type, setType] = useState("rotative");
  const [amount, setAmount] = useState("50000");
  const [frequency, setFrequency] = useState<Tontine["frequency"]>("monthly");
  const [capacity, setCapacity] = useState("10");
  const [startDate, setStartDate] = useState("");
  const [description, setDescription] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [invite, setInvite] = useState<InviteInfo | null>(null);

  const loadGroups = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const supabase = getSupabaseBrowserClient();
      const { data: userResult, error: userError } = await supabase.auth.getUser();
      if (userError) throw userError;
      if (!userResult.user) throw new Error("Votre session a expiré. Reconnectez-vous.");
      const { data: requestData, error: requestError } = await supabase.from("join_requests")
        .select("id,tontine_id,status,message,decision_reason,created_at,decided_at,tontine:tontines(name)")
        .eq("user_id", userResult.user.id).order("created_at", { ascending: false }).limit(20);
      if (requestError) throw requestError;
      setMyJoinRequests((requestData ?? []) as unknown as MyJoinRequest[]);
      const { data: membershipData, error: membershipError } = await supabase
        .from("tontine_members")
        .select("tontine_id,role")
        .eq("user_id", userResult.user.id)
        .eq("status", "active")
        .order("joined_at", { ascending: false });
      if (membershipError) throw membershipError;
      const memberships = (membershipData ?? []) as MembershipIdRow[];
      const roleByTontine = new Map(memberships.map((membership) => [membership.tontine_id, membership.role]));
      const ids = memberships.map((membership) => membership.tontine_id);
      if (ids.length === 0) {
        setGroups([]);
      } else {
        const { data: tontineData, error: tontineError } = await supabase
          .from("tontines")
          .select("id,name,type,description,objective,contribution_amount,currency,exchange_rate_cdf_per_usd,frequency,max_members,start_date,invite_code,status")
          .in("id", ids);
        if (tontineError) throw tontineError;
        setGroups((tontineData ?? []).map((tontine) => ({ role: roleByTontine.get(tontine.id) ?? "member", tontine: { ...tontine, currency: "CDF" } as Tontine })));
      }
      window.dispatchEvent(new CustomEvent("tontine:groups-updated"));
      window.dispatchEvent(new CustomEvent("tontine:groups-updated"));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Impossible de charger vos tontines.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadGroups(); }, [loadGroups]);

  const createGroup = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const supabase = getSupabaseBrowserClient();
      const { data: authData, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;
      if (!authData.user) throw new Error("Connectez-vous avant de créer une tontine.");
      const amountValue = Number(amount);
      const maxValue = Number(capacity);
      if (!Number.isFinite(amountValue) || amountValue <= 0) throw new Error("Le montant doit être supérieur à zéro.");
      if (!Number.isInteger(maxValue) || maxValue < 2 || maxValue > 500) throw new Error("La capacité doit être comprise entre 2 et 500 membres.");

      const { data, error: insertError } = await supabase
        .from("tontines")
        .insert({
          name: name.trim(),
          type,
          description: description.trim() || null,
          contribution_amount: amountValue,
          currency: "CDF",
          frequency,
          max_members: maxValue,
          start_date: startDate || null,
          creator_id: authData.user.id,
        })
        .select("id,name,invite_code")
        .single();
      if (insertError) throw insertError;
      setNotice(`Tontine créée. Tu es automatiquement président. Code d’invitation : ${data.invite_code}`);
      setName("");
      setDescription("");
      setInviteCode(data.invite_code);
      setShowCreate(false);
      await loadGroups();
    } catch (err) {
      setError(err instanceof Error ? err.message : "La création a échoué.");
    } finally {
      setBusy(false);
    }
  };

  const findInvite = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    setInvite(null);
    try {
      const { data, error: rpcError } = await getSupabaseBrowserClient()
        .rpc("lookup_tontine_by_invite_code", { p_invite_code: inviteCode.trim().toUpperCase() });
      if (rpcError) throw rpcError;
      const found = (data as InviteInfo[] | null)?.[0];
      if (!found) throw new Error("Aucune tontine active ne correspond à ce code.");
      setInvite(found);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Impossible de vérifier ce code.");
    } finally {
      setBusy(false);
    }
  };

  const requestJoin = async () => {
    if (!invite) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const { data: authData, error: authError } = await getSupabaseBrowserClient().auth.getUser();
      if (authError) throw authError;
      if (!authData.user) throw new Error("Reconnectez-vous pour envoyer une demande.");
      const { error: insertError } = await getSupabaseBrowserClient()
        .from("join_requests")
        .insert({ tontine_id: invite.id, user_id: authData.user.id, status: "pending" });
      if (insertError) throw insertError;
      setNotice("Demande envoyée. Vous pourrez rejoindre le groupe après validation du président ou du trésorier.");
      setInvite(null);
      setInviteCode("");
      await loadGroups();
    } catch (err) {
      setError(err instanceof Error ? err.message : "La demande n’a pas pu être envoyée.");
    } finally {
      setBusy(false);
    }
  };

  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setNotice("Code copié. Partage-le uniquement avec les personnes que tu souhaites inviter.");
    } catch {
      setNotice(`Code à partager : ${code}`);
    }
  };

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">Mes tontines et groupes</h2>
          <p className="mt-1 text-xs text-slate-500">Vos groupes réels, vos rôles et vos invitations.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setShowCreate((v) => !v)} className="flex items-center gap-1.5 rounded-xl bg-emerald-800 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-900">
            <Plus className="h-4 w-4" /> Créer une tontine
          </button>
          <button type="button" onClick={() => void loadGroups()} className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600" aria-label="Actualiser">
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </header>

      {showCreate && <form onSubmit={createGroup} className="space-y-3 rounded-2xl border border-emerald-200 bg-white p-4">
        <h3 className="text-sm font-extrabold text-slate-900">Créer un nouveau groupe</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-xs font-bold text-slate-700">Nom du groupe
            <input required minLength={2} maxLength={120} value={name} onChange={(e) => setName(e.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm" placeholder="Ex. Likelemba Famille" />
          </label>
          <label className="text-xs font-bold text-slate-700">Type
            <select value={type} onChange={(e) => setType(e.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm">
              <option value="rotative">Likelemba / rotative</option><option value="epargne">Épargne</option><option value="solidarite">Solidarité</option><option value="autre">Autre</option>
            </select>
          </label>
          <label className="text-xs font-bold text-slate-700">Montant de cotisation
            <input required type="number" min="1" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm" />
          </label>
          <label className="text-xs font-bold text-slate-700">Devise
            <div className="mt-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-bold text-slate-700">Franc congolais (CDF) — devise unique</div>
          </label>
          <label className="text-xs font-bold text-slate-700">Fréquence
            <select value={frequency} onChange={(e) => setFrequency(e.target.value as Tontine["frequency"])} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm"><option value="daily">Quotidienne</option><option value="weekly">Hebdomadaire</option><option value="biweekly">Toutes les deux semaines</option><option value="monthly">Mensuelle</option></select>
          </label>
          <label className="text-xs font-bold text-slate-700">Nombre maximum de membres
            <input required type="number" min="2" max="500" step="1" value={capacity} onChange={(e) => setCapacity(e.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm" />
          </label>
          <label className="text-xs font-bold text-slate-700">Date de démarrage (facultatif)
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm" />
          </label>
        </div>
        <label className="block text-xs font-bold text-slate-700">Description (facultatif)
          <textarea maxLength={2000} rows={2} value={description} onChange={(e) => setDescription(e.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm" />
        </label>
        <div className="flex flex-wrap justify-end gap-2"><button type="button" onClick={() => setShowCreate(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600">Annuler</button><button disabled={busy} className="rounded-xl bg-emerald-800 px-4 py-2 text-xs font-bold text-white disabled:opacity-50">{busy ? "Création…" : "Créer le groupe"}</button></div>
      </form>}

      <form onSubmit={findInvite} className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-4">
        <div className="min-w-0 flex-1"><label htmlFor="tontine-invite-code" className="mb-1.5 block text-xs font-bold text-slate-700"><KeyRound className="mr-1 inline h-3.5 w-3.5" />Rejoindre avec un code d’invitation</label><input id="tontine-invite-code" required maxLength={10} value={inviteCode} onChange={(e) => setInviteCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))} placeholder="EX. A1B2C3D4E5" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm uppercase tracking-wider" /></div>
        <button disabled={busy || inviteCode.trim().length < 6} className="self-end rounded-xl bg-emerald-800 px-4 py-2.5 text-xs font-bold text-white disabled:opacity-50">{busy ? "Vérification…" : "Vérifier le code"}</button>
      </form>

      {invite && <section className="space-y-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
        <div><span className="text-[10px] font-extrabold uppercase text-amber-800">Invitation trouvée</span><h3 className="mt-1 text-base font-extrabold text-slate-900">{invite.name}</h3><p className="mt-1 text-xs text-slate-600">{invite.description || invite.objective || "Aucune description fournie."}</p></div>
        <div className="grid grid-cols-2 gap-2 text-xs"><p>Cotisation : <strong>{formatGroupAmount(Number(invite.contribution_amount), invite.currency)} ({invite.currency})</strong></p><p>Fréquence : <strong>{frequencyLabels[invite.frequency]}</strong></p><p>Membres : <strong>{invite.active_members}/{invite.max_members}</strong></p><p>Type : <strong>{typeLabels[invite.type] || invite.type}</strong></p>{invite.currency === "USD" && <p>Taux du groupe : <strong>1 USD = {Number(invite.exchange_rate_cdf_per_usd ?? 2850).toLocaleString("fr-FR")} CDF</strong></p>}</div>
        <button type="button" disabled={busy || invite.active_members >= invite.max_members || myJoinRequests.some((request) => request.tontine_id === invite.id && request.status === "pending")} onClick={() => void requestJoin()} className="rounded-xl bg-emerald-800 px-4 py-2.5 text-xs font-bold text-white disabled:opacity-50">{busy ? "Envoi…" : invite.active_members >= invite.max_members ? "Groupe complet" : myJoinRequests.some((request) => request.tontine_id === invite.id && request.status === "pending") ? "Demande déjà envoyée" : "Envoyer une demande d’adhésion"}</button>
      </section>}

      {notice && <p role="status" className="rounded-xl border border-emerald-100 bg-emerald-50 p-3 text-xs text-emerald-900">{notice}</p>}
      {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">{error}</p>}

      {myJoinRequests.length > 0 && <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4"><div><h3 className="text-sm font-extrabold text-slate-900">Mes demandes d’adhésion</h3><p className="mt-1 text-xs text-slate-500">Suivez chaque demande jusqu’à la décision du bureau.</p></div><div className="space-y-2">{myJoinRequests.map((request) => <article key={request.id} className="flex flex-wrap items-start justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50 p-3"><div><p className="text-xs font-bold text-slate-900">{request.tontine?.name ?? "Tontine"}</p><p className="mt-1 text-[10px] text-slate-500">Envoyée le {new Date(request.created_at).toLocaleDateString("fr-FR")}{request.decided_at ? " · Décision le " + new Date(request.decided_at).toLocaleDateString("fr-FR") : ""}</p>{request.decision_reason && <p className="mt-1 text-[11px] text-rose-700">Motif : {request.decision_reason}</p>}</div><span className={request.status === "accepted" ? "rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-bold text-emerald-800" : request.status === "rejected" ? "rounded-full bg-rose-100 px-2.5 py-1 text-[10px] font-bold text-rose-800" : "rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-bold text-amber-800"}>{request.status === "accepted" ? "Approuvée" : request.status === "rejected" ? "Refusée" : request.status === "cancelled" ? "Annulée" : "En attente"}</span></article>)}</div></section>}
      {loading ? <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">Chargement de vos tontines…</div> :
        groups.length === 0 ? <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center"><Users className="mx-auto h-8 w-8 text-slate-300" /><p className="mt-3 text-sm font-bold text-slate-700">Vous n’avez encore aucune tontine.</p><p className="mt-1 text-xs text-slate-500">Créez votre groupe ou rejoignez-en un avec un code d’invitation.</p></div> :
        <div className="grid gap-3 md:grid-cols-2">{groups.filter((row) => row.tontine).map((row) => { const group = row.tontine!; return <article key={group.id} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex items-start justify-between gap-2"><div className="min-w-0"><span className="rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-800">{typeLabels[group.type] || group.type}</span><h3 className="mt-2 truncate text-sm font-extrabold text-slate-900">{group.name}</h3></div><span className="rounded-full bg-amber-50 px-2 py-1 text-[10px] font-bold text-amber-800">{row.role === "president" ? "Président" : row.role === "treasurer" ? "Trésorier" : "Membre"}</span></div>
          <p className="text-xs font-semibold text-slate-600">{formatGroupAmount(Number(group.contribution_amount), group.currency)} · {group.currency} / {frequencyLabels[group.frequency]}</p>{group.currency === "USD" && <p className="mt-1 text-[10px] text-slate-500">Taux du groupe : 1 USD = {Number(group.exchange_rate_cdf_per_usd ?? 2850).toLocaleString("fr-FR")} CDF</p>}
          <div className="flex items-center justify-between border-t border-slate-100 pt-3"><span className="text-[11px] text-slate-500">Capacité : {group.max_members} membres</span><button type="button" onClick={() => void copyCode(group.invite_code)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-bold text-emerald-800"><Copy className="h-3.5 w-3.5" />Code {group.invite_code}</button></div>
        </article>; })}</div>
      }
      <p className="text-[10px] text-slate-400"><CheckCircle2 className="mr-1 inline h-3.5 w-3.5" />Les groupes et demandes sont enregistrés dans Supabase. Aucun paiement Mobile Money n’est exécuté ici.</p>
    </div>
  );
}
