"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { CalendarDays, CheckCircle2, Clock3, FileUp, RefreshCw, Send, Users, ShieldCheck, ArrowUp, ArrowDown } from "lucide-react";
import { getSupabaseBrowserClient } from "../../../lib/supabase/client";

type GroupRecord = {
  id: string; name: string; type: string; contribution_amount: number; currency: "CDF" | "USD";
  frequency: string; max_members: number; start_date: string | null; exchange_rate_cdf_per_usd: number;
};
type Group = GroupRecord & { role: "president" | "treasurer" | "member" };
type ContributionRow = {
  id: string; tontine_id: string; amount: number; currency: "CDF" | "USD"; status: string;
  declared_at: string; validated_at: string | null; rejection_reason: string | null;
  proof_path: string | null; payment_method: string | null; payment_reference: string | null;
  period_label: string | null; tontine?: { name: string } | null; member?: { display_name: string } | null;
};
type TransactionRow = { id: string; tontine_id: string; type: string; amount: number; currency: "CDF" | "USD"; description: string | null; reference: string | null; created_at: string; amount_cdf_equivalent: number | null; tontine: { name: string } | null };
type ClaimRow = { id: string; tontine_id: string; user_id: string; subject: string; message: string; status: "open" | "in_review" | "resolved" | "rejected"; resolution: string | null; created_at: string; member: { display_name: string } | null; tontine: { name: string } | null };
type JoinRequestRow = { id: string; tontine_id: string; user_id: string; message: string | null; created_at: string; profile: { display_name: string } | null; tontine: { name: string } | null };
type Turn = {
  id: string; user_id: string; turn_number: number; status: string; due_date: string | null;
  payout_amount: number | null; payout_currency: "CDF" | "USD" | null; payout_reference: string | null;
  paid_at: string | null; memberName: string;
};
type Rotation = {
  id: string; tontine_id: string; cycle_number: number; status: string; current_turn_id: string | null; started_at: string;
  turns: Turn[]; progress: Record<string, { active_members: number; confirmed_members: number; required_amount: number; confirmed_amount: number }>;
};
type RotationCandidate = { user_id: string; display_name: string };
type RotationObligation = { user_id: string; display_name: string; expected_amount: number; due_date: string | null; status: "confirmed" | "pending" | "rejected" | "late" | "due"; declared_at: string | null; declared_amount: number | null };

const money = (amount: number, currency: "CDF" | "USD" = "CDF") =>
  new Intl.NumberFormat("fr-FR", { style: "currency", currency, maximumFractionDigits: currency === "CDF" ? 0 : 2 }).format(amount);
const frequencyName: Record<string, string> = {
  daily: "Quotidienne", weekly: "Hebdomadaire", biweekly: "Toutes les deux semaines", monthly: "Mensuelle",
};
const statusName: Record<string, string> = {
  declared: "Déclarée", confirmed: "Confirmée", rejected: "Rejetée", late: "En retard",
};
const statusStyle: Record<string, string> = {
  declared: "bg-amber-100 text-amber-800", confirmed: "bg-emerald-100 text-emerald-800",
  rejected: "bg-rose-100 text-rose-800", late: "bg-rose-100 text-rose-800",
};
function messageOf(error: unknown) { return error instanceof Error ? error.message : "Une erreur est survenue."; }

async function loadMyGroups(): Promise<{ userId: string; groups: Group[] }> {
  const supabase = getSupabaseBrowserClient();
  const { data: auth, error: authError } = await supabase.auth.getUser();
  if (authError) throw authError;
  if (!auth.user) throw new Error("Votre session a expiré. Reconnectez-vous.");
  const { data: membershipData, error: membershipError } = await supabase.from("tontine_members")
    .select("tontine_id,role")
    .eq("user_id", auth.user.id).eq("status", "active").order("joined_at", { ascending: false });
  if (membershipError) throw membershipError;
  const membershipRows = (membershipData ?? []) as { tontine_id: string; role: Group["role"] }[];
  const tontineIds = membershipRows.map((row) => row.tontine_id);
  if (!tontineIds.length) return { userId: auth.user.id, groups: [] };
  const { data: tontineData, error: tontineError } = await supabase.from("tontines")
    .select("id,name,type,contribution_amount,currency,frequency,max_members,start_date,exchange_rate_cdf_per_usd")
    .in("id", tontineIds);
  if (tontineError) throw tontineError;
  const tontineById = new Map(((tontineData ?? []) as GroupRecord[]).map((tontine) => [tontine.id, tontine]));
  const groups = membershipRows.flatMap((row) => {
    const tontine = tontineById.get(row.tontine_id);
    return tontine ? [{ ...tontine, role: row.role }] : [];
  });
  return { userId: auth.user.id, groups };
}

export function MemberContributionsView() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [items, setItems] = useState<ContributionRow[]>([]);
  const [selectedGroup, setSelectedGroup] = useState("");
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("M-Pesa");
  const [reference, setReference] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const currentGroup = groups.find((group) => group.id === selectedGroup);
  const selectedContributionAmount = currentGroup?.contribution_amount;

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const { userId, groups: mine } = await loadMyGroups();
      setGroups(mine);
      setRateInputs((previous)=>{const next={...previous};for(const group of mine){if(next[group.id]===undefined)next[group.id]=String(group.exchange_rate_cdf_per_usd??2850);}return next;});
      setSelectedGroup((old) => mine.some((g) => g.id === old) ? old : mine[0]?.id ?? "");
      if (mine.length) {
        const { data, error: queryError } = await getSupabaseBrowserClient().from("contributions")
          .select("id,tontine_id,amount,currency,status,declared_at,validated_at,rejection_reason,proof_path,payment_method,payment_reference,period_label,tontine:tontines(name)")
          .eq("user_id", userId).order("declared_at", { ascending: false });
        if (queryError) throw queryError;
        setItems((data ?? []) as unknown as ContributionRow[]);
      } else setItems([]);
    } catch (err) { setError(messageOf(err)); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    if (selectedContributionAmount !== undefined) setAmount(String(selectedContributionAmount));
  }, [selectedGroup, selectedContributionAmount]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); if (!currentGroup) return;
    setBusy(true); setError(""); setNotice("");
    let uploadedPath: string | null = null;
    try {
      const supabase = getSupabaseBrowserClient();
      const { data: auth, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;
      if (!auth.user) throw new Error("Reconnectez-vous pour déclarer une cotisation.");
      const value = Number(amount);
      if (!Number.isFinite(value) || value !== Number(currentGroup.contribution_amount)) {
        throw new Error(`Le montant attendu est exactement ${money(currentGroup.contribution_amount, currentGroup.currency)}.`);
      }
      if (file) {
        if (!["image/jpeg", "image/png", "application/pdf"].includes(file.type)) {
          throw new Error("Formats acceptés : JPG, PNG ou PDF.");
        }
        if (file.size > 5 * 1024 * 1024) throw new Error("Le justificatif ne peut pas dépasser 5 Mo.");
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
        uploadedPath = `${currentGroup.id}/${auth.user.id}/${crypto.randomUUID()}-${safeName}`;
        const { error: uploadError } = await supabase.storage.from("tontine-proofs").upload(uploadedPath, file, { contentType: file.type, upsert: false });
        if (uploadError) throw uploadError;
      }
      const { data: rotation, error: rotationError } = await supabase.from("tontine_rotations")
        .select("current_turn_id").eq("tontine_id", currentGroup.id).eq("status", "active").maybeSingle();
      if (rotationError) throw rotationError;
      if (currentGroup.type === "rotative" && !rotation?.current_turn_id) {
        throw new Error("Le président doit démarrer le premier tour avant que les membres puissent déclarer leurs cotisations.");
      }
      const { error: insertError } = await supabase.from("contributions").insert({
        tontine_id: currentGroup.id, user_id: auth.user.id, amount: value, currency: currentGroup.currency,
        rotation_turn_id: rotation?.current_turn_id ?? null, proof_path: uploadedPath,
        payment_method: method, payment_reference: reference.trim() || null,
        period_label: rotation?.current_turn_id ? "Cotisation du tour actif" : "Cotisation",
      });
      if (insertError) throw insertError;
      setReference(""); setFile(null); setNotice("Déclaration enregistrée. Elle reste en attente jusqu’à la vérification par le président ou le trésorier.");
      await load();
    } catch (err) {
      if (uploadedPath) await getSupabaseBrowserClient().storage.from("tontine-proofs").remove([uploadedPath]);
      setError(messageOf(err));
    } finally { setBusy(false); }
  };

  return <div className="space-y-5">
    <header><h2 className="text-xl font-extrabold text-slate-900">Déclarer une cotisation</h2><p className="mt-1 text-xs text-slate-500">Les déclarations et confirmations proviennent maintenant de Supabase. Une déclaration n’est jamais comptée comme encaissée.</p></header>
    {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">{error}</p>}
    {notice && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800">{notice}</p>}
    <div className="grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <form onSubmit={submit} className="space-y-4 rounded-3xl border border-slate-200 bg-white p-5">
        <label className="block text-xs font-bold text-slate-700">Tontine
          <select required value={selectedGroup} onChange={(e) => setSelectedGroup(e.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
            {groups.map((group) => <option key={group.id} value={group.id}>{group.name}</option>)}
          </select>
        </label>
        {currentGroup ? <>
          <div className="rounded-xl bg-emerald-50 p-3 text-xs text-emerald-900">
            <p>Montant attendu : <strong>{money(currentGroup.contribution_amount, currentGroup.currency)}</strong></p>
          </div>
          <label className="block text-xs font-bold text-slate-700">Montant versé ({currentGroup.currency})
            <input required type="number" min="0.01" step={currentGroup.currency === "CDF" ? "1" : "0.01"} value={amount} onChange={(e) => setAmount(e.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-bold"/>
          </label>
          <fieldset><legend className="mb-2 text-xs font-bold text-slate-700">Canal utilisé (déclaration uniquement)</legend><div className="grid grid-cols-3 gap-2">
            {["M-Pesa","Airtel Money","Orange Money"].map((name) => <button key={name} type="button" aria-pressed={method===name} onClick={() => setMethod(name)} className={method===name ? "rounded-xl border-2 border-emerald-700 bg-emerald-50 p-2 text-[11px] font-bold text-emerald-800" : "rounded-xl border border-slate-200 bg-white p-2 text-[11px] font-semibold text-slate-600"}>{name}</button>)}
          </div></fieldset>
          <label className="block text-xs font-bold text-slate-700">Référence du paiement (facultatif)
            <input value={reference} onChange={(e) => setReference(e.target.value)} placeholder="Référence reçue de l’opérateur" className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm"/>
          </label>
          <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3 text-xs text-slate-600">
            <FileUp className="h-5 w-5 text-emerald-700"/><span><strong className="block text-slate-800">{file?.name ?? "Joindre un justificatif"}</strong><span>Image ou PDF · 5 Mo maximum · stockage privé</span></span>
            <input type="file" accept="image/jpeg,image/png,application/pdf" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="sr-only"/>
          </label>
          <button disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-4 py-3 text-sm font-bold text-white disabled:opacity-50"><Send className="h-4 w-4"/>{busy ? "Enregistrement…" : "Envoyer la déclaration"}</button>
        </> : <p className="rounded-xl bg-slate-50 p-4 text-xs text-slate-600">Vous devez d’abord rejoindre une tontine active.</p>}
        <p className="text-[11px] leading-relaxed text-slate-500">Tontine Plus ne transfère pas encore l’argent via M-Pesa, Airtel Money ou Orange Money. Le paiement est effectué en dehors de l’application, puis déclaré ici.</p>
      </form>
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2"><h3 className="text-sm font-extrabold text-slate-900">Historique réel de mes cotisations</h3><button type="button" onClick={() => void load()} className="text-xs font-bold text-emerald-800"><RefreshCw className="mr-1 inline h-3.5 w-3.5"/>Actualiser</button></div>
        {loading ? <p className="rounded-xl bg-white p-5 text-xs text-slate-500">Chargement…</p> : items.length === 0 ? <p className="rounded-xl border border-dashed border-slate-300 bg-white p-5 text-xs text-slate-500">Aucune déclaration enregistrée.</p> : items.map((item) => <article key={item.id} className="rounded-2xl border border-slate-200 bg-white p-3.5">
          <div className="flex items-start justify-between gap-2"><div><p className="text-xs font-bold text-slate-900">{item.tontine?.name ?? "Tontine"}</p><p className="mt-1 text-[11px] text-slate-500">{item.payment_method ?? "Paiement externe"} · {new Date(item.declared_at).toLocaleString("fr-FR")}</p></div><span className={`rounded-full px-2 py-1 text-[10px] font-bold ${statusStyle[item.status] ?? "bg-slate-100 text-slate-700"}`}>{statusName[item.status] ?? item.status}</span></div>
          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5"><strong className="text-sm text-slate-900">{money(Number(item.amount), item.currency)}</strong><span className="text-[10px] text-slate-500">{item.payment_reference ? `Réf. ${item.payment_reference}` : item.period_label ?? ""}</span></div>
          {item.rejection_reason && <p className="mt-2 rounded-lg bg-rose-50 p-2 text-[11px] text-rose-800">Motif : {item.rejection_reason}</p>}
        </article>)}
      </section>
    </div>
  </div>;
}

export function MemberScheduleView() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [rotations, setRotations] = useState<Rotation[]>([]);
  const [candidates, setCandidates] = useState<Record<string, RotationCandidate[]>>({});
  const [memberOrder, setMemberOrder] = useState<Record<string, string[]>>({});
  const [obligations, setObligations] = useState<Record<string, RotationObligation[]>>({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [reference, setReference] = useState<Record<string,string>>({});
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const { groups: mine } = await loadMyGroups();
      setGroups(mine);
      const supabase = getSupabaseBrowserClient();
      const rotativeGroups = mine.filter((group) => group.type === "rotative");
      const candidateMap: Record<string, RotationCandidate[]> = {};
      if (rotativeGroups.length) {
        const { data: memberRows, error: memberError } = await supabase.from("tontine_members")
          .select("tontine_id,user_id,joined_at,profile:profiles!tontine_members_user_id_fkey(display_name)")
          .in("tontine_id", rotativeGroups.map((group) => group.id)).eq("status", "active")
          .order("joined_at", { ascending: true });
        if (memberError) throw memberError;
        for (const row of (memberRows ?? []) as unknown as { tontine_id: string; user_id: string; profile: { display_name: string | null } | null }[]) {
          candidateMap[row.tontine_id] ??= [];
          candidateMap[row.tontine_id].push({ user_id: row.user_id, display_name: row.profile?.display_name ?? "Membre" });
        }
      }
      setCandidates(candidateMap);
      setMemberOrder((previous) => {
        const next = { ...previous };
        for (const group of rotativeGroups) {
          const available = (candidateMap[group.id] ?? []).map((member) => member.user_id);
          const retained = (previous[group.id] ?? []).filter((id) => available.includes(id));
          next[group.id] = [...retained, ...available.filter((id) => !retained.includes(id))];
        }
        return next;
      });
      const rotationRows: Rotation[] = [];
      const obligationMap: Record<string, RotationObligation[]> = {};
      for (const group of mine.filter((g) => g.type === "rotative")) {
        const { data, error: rotationError } = await supabase.from("tontine_rotations")
          .select("id,tontine_id,cycle_number,status,current_turn_id,started_at,turns:tontine_rotation_turns!tontine_rotation_turns_rotation_id_fkey(id,user_id,turn_number,status,due_date,payout_amount,payout_currency,payout_reference,paid_at)")
          .eq("tontine_id", group.id).order("cycle_number", { ascending: false }).limit(1).maybeSingle();
        if (rotationError) throw rotationError;
        if (!data) continue;
        const turns = (data.turns ?? []) as Omit<Turn,"memberName">[];
        const ids = [...new Set(turns.map((turn) => turn.user_id))];
        const { data: profiles, error: profileError } = ids.length
          ? await supabase.from("profiles").select("id,display_name").in("id", ids)
          : { data: [], error: null };
        if (profileError) throw profileError;
        const profileRows = (profiles ?? []) as { id: string; display_name: string | null }[];
        const names = new Map(profileRows.map((profile) => [profile.id, profile.display_name]));
        const enriched = turns.map((turn) => ({ ...turn, memberName: names.get(turn.user_id) ?? "Membre" })) as Turn[];
        const progress: Rotation["progress"] = {};
        if (data.current_turn_id) {
          const { data: stats, error: statsError } = await supabase.rpc("get_rotation_turn_progress", { p_turn_id: data.current_turn_id });
          if (statsError) throw statsError;
          progress[data.current_turn_id] = (stats?.[0] ?? stats) as Rotation["progress"][string];
          const { data: obligationRows, error: obligationError } = await supabase.rpc("get_rotation_turn_obligations", { p_turn_id: data.current_turn_id });
          if (obligationError) throw obligationError;
          obligationMap[data.current_turn_id] = (obligationRows ?? []) as RotationObligation[];
        }
        rotationRows.push({ ...data, turns: enriched, progress });
      }
      setRotations(rotationRows);
      setObligations(obligationMap);
    } catch (err) { setError(messageOf(err)); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  const moveCandidate = (groupId: string, index: number, direction: -1 | 1) => {
    setMemberOrder((previous) => {
      const order = [...(previous[groupId] ?? [])];
      const target = index + direction;
      if (target < 0 || target >= order.length) return previous;
      [order[index], order[target]] = [order[target], order[index]];
      return { ...previous, [groupId]: order };
    });
  };

  const start = async (groupId: string) => {
    setBusy(groupId); setError(""); setNotice("");
    try {
      const order = memberOrder[groupId] ?? (candidates[groupId] ?? []).map((member) => member.user_id);
      const { error: rpcError } = await getSupabaseBrowserClient().rpc("start_tontine_rotation_ordered", { p_tontine_id: groupId, p_member_order: order });
      if (rpcError) throw rpcError;
      setNotice("Ordre de rotation créé à partir des membres actifs et enregistré dans la base de données.");
      await load();
    } catch (err) { setError(messageOf(err)); }
    finally { setBusy(""); }
  };
  const pay = async (turnId: string) => {
    const ref = reference[turnId]?.trim();
    if (!ref) { setError("Saisissez la référence du décaissement réellement effectué."); return; }
    setBusy(turnId); setError(""); setNotice("");
    try {
      const { error: rpcError } = await getSupabaseBrowserClient().rpc("record_tontine_payout", { p_turn_id: turnId, p_reference: ref });
      if (rpcError) throw rpcError;
      setNotice("Décaissement enregistré et tour suivant activé.");
      await load();
    } catch (err) { setError(messageOf(err)); }
    finally { setBusy(""); }
  };

  const rotationByGroup = useMemo(() => new Map(rotations.map((rotation) => [rotation.tontine_id, rotation])), [rotations]);
  return <div className="space-y-5">
    <header><h2 className="text-xl font-extrabold text-slate-900">Échéances et rotation des bénéficiaires</h2><p className="mt-1 text-xs text-slate-500">Ordre, tour actif, cotisations confirmées et décaissements enregistrés en base de données.</p></header>
    {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-xs text-rose-800">{error}</p>}
    {notice && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800">{notice}</p>}
    {loading ? <p className="rounded-xl bg-white p-5 text-xs text-slate-500">Chargement des rotations…</p> : groups.filter((g) => g.type === "rotative").length === 0 ? <p className="rounded-xl border border-dashed border-slate-300 bg-white p-5 text-xs text-slate-500">Aucune tontine rotative active. Créez une tontine de type Likelemba pour configurer une rotation.</p> : groups.filter((g) => g.type === "rotative").map((group) => {
      const rotation = rotationByGroup.get(group.id);
      const current = rotation?.turns.find((turn) => turn.id === rotation.current_turn_id);
      const stats = current ? rotation?.progress[current.id] : null;
      const percent = stats?.active_members ? Math.round((stats.confirmed_members / stats.active_members) * 100) : 0;
      const canStart = group.role === "president" && (!rotation || rotation.status === "completed");
      const canRecord = !!current && (group.role === "president" || group.role === "treasurer") && stats?.active_members === stats?.confirmed_members && (stats?.active_members ?? 0) > 0;
      return <article key={group.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="bg-emerald-950 p-4 text-white"><div className="flex items-start justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-wide text-emerald-300">Likelemba · Tontine active</p><h3 className="mt-1 text-sm font-extrabold">{group.name}</h3><p className="mt-1 text-xs text-emerald-100">{money(group.contribution_amount,group.currency)} par membre / {frequencyName[group.frequency] ?? group.frequency}</p></div><CalendarDays className="h-5 w-5 text-amber-300"/></div></div>
        <div className="space-y-4 p-4">
          {!rotation ? <div className="rounded-xl bg-amber-50 p-3 text-xs text-amber-900"><p>Aucune rotation active. Le président peut choisir l’ordre des bénéficiaires avant de démarrer le cycle.</p><div className="mt-3 space-y-2">{(memberOrder[group.id] ?? (candidates[group.id] ?? []).map((member) => member.user_id)).map((userId, index) => { const member = (candidates[group.id] ?? []).find((candidate) => candidate.user_id === userId); return <div key={userId} className="flex items-center gap-2 rounded-lg border border-amber-100 bg-white p-2"><span className="w-7 text-center text-[10px] font-extrabold">#{index + 1}</span><span className="min-w-0 flex-1 truncate text-xs font-semibold text-slate-800">{member?.display_name ?? "Membre"}</span>{group.role === "president" && <><button type="button" aria-label="Monter le bénéficiaire" disabled={index === 0} onClick={() => moveCandidate(group.id,index,-1)} className="rounded-md border border-slate-200 p-1 disabled:opacity-30"><ArrowUp className="h-3.5 w-3.5"/></button><button type="button" aria-label="Descendre le bénéficiaire" disabled={index === (memberOrder[group.id] ?? candidates[group.id] ?? []).length - 1} onClick={() => moveCandidate(group.id,index,1)} className="rounded-md border border-slate-200 p-1 disabled:opacity-30"><ArrowDown className="h-3.5 w-3.5"/></button></>}</div>; })}</div>{canStart && <button disabled={busy===group.id || (candidates[group.id] ?? []).length < 2} onClick={() => void start(group.id)} className="mt-3 rounded-lg bg-emerald-800 px-3 py-2 font-bold text-white disabled:opacity-50">{busy===group.id ? "Initialisation…" : "Démarrer le cycle réel"}</button>}{canStart && (candidates[group.id] ?? []).length < 2 && <p className="mt-2 text-[11px] text-rose-800">Il faut au moins deux membres actifs pour démarrer.</p>}{group.role !== "president" && <p className="mt-2 text-[11px]">Seul le président peut modifier l’ordre et démarrer le cycle.</p>}</div>
          : <>
            <div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-xs font-bold text-slate-900">{rotation.status === "completed" ? "Rotation terminée" : current ? `Tour #${current.turn_number} · ${current.memberName}` : "Aucun tour actif"}</p><p className="mt-1 text-[11px] text-slate-500">Cycle #{rotation.cycle_number} · démarré le {new Date(rotation.started_at).toLocaleDateString("fr-FR")}</p></div><div className="flex items-center gap-2"><span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-bold text-emerald-800">{rotation.status === "active" ? "En cours" : "Terminée"}</span></div></div>{rotation.status === "completed" && group.role === "president" && <section className="rounded-xl bg-amber-50 p-3"><h4 className="text-xs font-extrabold text-amber-900">Préparer le cycle suivant : ordre des bénéficiaires</h4><div className="mt-2 space-y-2">{(memberOrder[group.id] ?? (candidates[group.id] ?? []).map((member) => member.user_id)).map((userId,index)=>{const member=(candidates[group.id]??[]).find((candidate)=>candidate.user_id===userId);return <div key={userId} className="flex items-center gap-2 rounded-lg border border-amber-100 bg-white p-2"><span className="w-7 text-center text-[10px] font-extrabold">#{index+1}</span><span className="min-w-0 flex-1 truncate text-xs font-semibold text-slate-800">{member?.display_name??"Membre"}</span><button type="button" aria-label="Monter le bénéficiaire" disabled={index===0} onClick={()=>moveCandidate(group.id,index,-1)} className="rounded-md border border-slate-200 p-1 disabled:opacity-30"><ArrowUp className="h-3.5 w-3.5"/></button><button type="button" aria-label="Descendre le bénéficiaire" disabled={index===(memberOrder[group.id]??candidates[group.id]??[]).length-1} onClick={()=>moveCandidate(group.id,index,1)} className="rounded-md border border-slate-200 p-1 disabled:opacity-30"><ArrowDown className="h-3.5 w-3.5"/></button></div>;})}</div><button disabled={busy===group.id||(candidates[group.id]??[]).length<2} onClick={()=>void start(group.id)} className="mt-3 rounded-lg bg-emerald-800 px-3 py-2 text-xs font-bold text-white disabled:opacity-50">{busy===group.id?"Initialisation…":"Démarrer cycle suivant"}</button></section>}<div><div className="flex items-center justify-between text-[11px] text-slate-500"><span>Avancement du cycle</span><strong>{rotation.turns.filter((turn)=>turn.status==="paid").length}/{rotation.turns.length} tours payés</strong></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-emerald-600" style={{width:`${rotation.turns.length ? Math.round(rotation.turns.filter((turn)=>turn.status==="paid").length/rotation.turns.length*100) : 0}%`}}/></div></div>
            {current && <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-3">
              <div className="flex items-center justify-between gap-2 text-xs"><span className="font-semibold text-emerald-900">Cotisations confirmées pour ce tour</span><strong className="text-emerald-900">{stats?.confirmed_members ?? 0}/{stats?.active_members ?? 0}</strong></div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-white"><div className="h-full rounded-full bg-emerald-600" style={{width:`${percent}%`}}/></div>
              <p className="mt-2 text-[11px] text-emerald-900">Collecté confirmé : {money(Number(stats?.confirmed_amount ?? 0),group.currency)} / {money(Number(stats?.required_amount ?? 0),group.currency)}</p>
              {canRecord && <div className="mt-3 space-y-2"><label className="block text-[11px] font-semibold text-emerald-900">Référence du décaissement externe<input value={reference[current.id] ?? ""} onChange={(e)=>setReference((old)=>({...old,[current.id]:e.target.value}))} placeholder="Référence / reçu signé" className="mt-1 w-full rounded-lg border border-emerald-200 bg-white px-3 py-2 text-xs text-slate-900"/></label><button disabled={busy===current.id} onClick={()=>void pay(current.id)} className="rounded-lg bg-emerald-800 px-3 py-2 text-xs font-bold text-white disabled:opacity-50">{busy===current.id ? "Enregistrement…" : `Enregistrer le versement à ${current.memberName}`}</button></div>}
              {current && !canRecord && <p className="mt-2 text-[10px] text-slate-600">Le versement ne peut être enregistré que lorsque toutes les cotisations du tour sont confirmées. Le paiement est effectué hors application.</p>}
            </div>}
            {current && <section className="space-y-2 rounded-xl border border-slate-200 bg-white p-3"><h4 className="text-xs font-extrabold text-slate-800">Statut réel des cotisations du tour</h4>{(obligations[current.id] ?? []).map((obligation) => <div key={obligation.user_id} className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 py-2 last:border-0"><div><p className="text-xs font-semibold text-slate-800">{obligation.display_name}</p><p className="text-[10px] text-slate-500">{obligation.declared_at ? new Date(obligation.declared_at).toLocaleDateString("fr-FR") : obligation.due_date ? "Échéance : " + new Date(obligation.due_date + "T00:00:00").toLocaleDateString("fr-FR") : "Aucune déclaration"}</p></div><div className="text-right"><span className={obligation.status === "confirmed" ? "rounded-full bg-emerald-100 px-2 py-1 text-[10px] font-bold text-emerald-800" : obligation.status === "late" ? "rounded-full bg-rose-100 px-2 py-1 text-[10px] font-bold text-rose-800" : obligation.status === "rejected" ? "rounded-full bg-rose-100 px-2 py-1 text-[10px] font-bold text-rose-800" : obligation.status === "pending" ? "rounded-full bg-amber-100 px-2 py-1 text-[10px] font-bold text-amber-800" : "rounded-full bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-700"}>{obligation.status === "confirmed" ? "Confirmée" : obligation.status === "pending" ? "En attente de validation" : obligation.status === "rejected" ? "Rejetée" : obligation.status === "late" ? "En retard" : "À payer"}</span><p className="mt-1 text-[10px] text-slate-500">{money(Number(obligation.declared_amount ?? obligation.expected_amount),group.currency)}</p></div></div>)}</section>}
            <div className="space-y-2"><h4 className="text-xs font-extrabold text-slate-800">Ordre officiel des bénéficiaires</h4>{[...rotation.turns].sort((a,b)=>a.turn_number-b.turn_number).map((turn)=> <div key={turn.id} className="flex items-center gap-3 rounded-xl border border-slate-100 p-2.5"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-[10px] font-extrabold text-slate-700">#{turn.turn_number}</span><div className="min-w-0 flex-1"><p className="truncate text-xs font-bold text-slate-800">{turn.memberName}</p><p className="text-[10px] text-slate-500">{turn.due_date ? new Date(turn.due_date+"T00:00:00").toLocaleDateString("fr-FR") : "Date à confirmer"}</p></div><span className={turn.status==="paid"?"rounded-full bg-emerald-100 px-2 py-1 text-[10px] font-bold text-emerald-800":turn.status==="current"?"rounded-full bg-amber-100 px-2 py-1 text-[10px] font-bold text-amber-800":"rounded-full bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-600"}>{turn.status==="paid"?"Payé":turn.status==="current"?"En cours":"À venir"}</span></div>)}</div>
          </>}
        </div>
      </article>;
    })}
    <p className="text-[11px] text-slate-500">Le bouton de décaissement enregistre la preuve d’un paiement effectué en dehors de Tontine Plus. Aucun transfert Mobile Money n’est simulé ni exécuté.</p>
  </div>;
}

export function MemberCommunityView() {
  type Claim = { id: string; tontine_id: string; subject: string; message: string; status: "open" | "in_review" | "resolved" | "rejected"; resolution: string | null; created_at: string; tontine: { name: string } | null };
  const [members, setMembers] = useState<{ tontine_id: string; user_id: string; role: string; profile: { display_name: string | null } | null; tontine: { name: string } | null }[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [claims, setClaims] = useState<Claim[]>([]);
  const [selectedGroup, setSelectedGroup] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const { groups: mine } = await loadMyGroups();
      setGroups(mine);
      setSelectedGroup((old) => mine.some((group) => group.id === old) ? old : mine[0]?.id ?? "");
      if (!mine.length) { setMembers([]); setClaims([]); return; }
      const supabase = getSupabaseBrowserClient();
      const [memberResult, claimResult] = await Promise.all([
        supabase.from("tontine_members").select("tontine_id,user_id,role,profile:profiles!tontine_members_user_id_fkey(display_name),tontine:tontines(name)")
          .in("tontine_id", mine.map((group) => group.id)).eq("status", "active"),
        supabase.from("tontine_claims").select("id,tontine_id,subject,message,status,resolution,created_at,tontine:tontines(name)")
          .order("created_at", { ascending: false }).limit(100),
      ]);
      if (memberResult.error) throw memberResult.error;
      if (claimResult.error) throw claimResult.error;
      setMembers((memberResult.data ?? []) as unknown as typeof members);
      setClaims((claimResult.data ?? []) as unknown as Claim[]);
    } catch (err) { setError(messageOf(err)); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);
  const submitClaim = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedGroup) { setError("Rejoignez une tontine avant de déposer une réclamation."); return; }
    setBusy(true); setError(""); setNotice("");
    try {
      const supabase = getSupabaseBrowserClient();
      const { data: auth, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;
      if (!auth.user) throw new Error("Votre session a expiré. Reconnectez-vous.");
      const { error: insertError } = await supabase.from("tontine_claims").insert({
        tontine_id: selectedGroup, user_id: auth.user.id, subject: subject.trim(), message: message.trim(),
      });
      if (insertError) throw insertError;
      setSubject(""); setMessage("");
      setNotice("Votre réclamation a été enregistrée et transmise au président et au trésorier.");
      await load();
    } catch (err) { setError(messageOf(err)); }
    finally { setBusy(false); }
  };
  const claimStatus: Record<Claim["status"], string> = { open: "Ouverte", in_review: "En traitement", resolved: "Résolue", rejected: "Clôturée" };
  return <div className="space-y-5">
    <header><h2 className="text-xl font-extrabold text-slate-900">Membres & réclamations</h2><p className="mt-1 text-xs text-slate-500">Annuaire des membres actifs et suivi réel de vos demandes auprès du bureau.</p></header>
    {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-xs text-rose-800">{error}</p>}
    {notice && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800">{notice}</p>}
    {loading ? <p className="rounded-xl bg-white p-5 text-xs text-slate-500">Chargement…</p> : members.length === 0 ? <p className="rounded-xl border border-dashed border-slate-300 bg-white p-5 text-xs text-slate-500">Rejoignez une tontine pour voir son annuaire et contacter son bureau.</p> : <div className="grid gap-3 md:grid-cols-2">{members.map((member) => <article key={member.tontine_id + member.user_id} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-50 text-xs font-extrabold text-emerald-800">{(member.profile?.display_name ?? "M").split(" ").map((part: string) => part[0]).slice(0, 2).join("")}</span><div className="min-w-0 flex-1"><p className="truncate text-xs font-bold text-slate-900">{member.profile?.display_name ?? "Membre"}</p><p className="truncate text-[10px] text-slate-500">{member.tontine?.name ?? "Tontine"}</p></div><span className="text-[10px] font-semibold text-emerald-800">{member.role === "president" ? "Président" : member.role === "treasurer" ? "Trésorier" : "Membre"}</span></article>)}</div>}
    <div className="grid gap-4 lg:grid-cols-2">
      <form onSubmit={submitClaim} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
        <div><h3 className="text-sm font-extrabold text-slate-900">Déposer une réclamation</h3><p className="mt-1 text-[11px] text-slate-500">Votre message sera visible par les responsables de la tontine concernée.</p></div>
        <label className="block text-xs font-semibold text-slate-700">Tontine<select required value={selectedGroup} onChange={(event) => setSelectedGroup(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">{groups.map((group) => <option key={group.id} value={group.id}>{group.name}</option>)}</select></label>
        <label className="block text-xs font-semibold text-slate-700">Objet<input required minLength={5} maxLength={160} value={subject} onChange={(event) => setSubject(event.target.value)} placeholder="Ex. Cotisation non prise en compte" className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5"/></label>
        <label className="block text-xs font-semibold text-slate-700">Description<textarea required minLength={10} maxLength={5000} rows={4} value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Décrivez clairement le problème rencontré…" className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5"/></label>
        <button disabled={busy || !groups.length} className="w-full rounded-xl bg-emerald-800 px-4 py-3 text-xs font-bold text-white disabled:opacity-50">{busy ? "Envoi…" : "Envoyer la réclamation"}</button>
      </form>
      <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
        <div className="flex items-center justify-between gap-2"><h3 className="text-sm font-extrabold text-slate-900">Mes réclamations</h3><button type="button" onClick={() => void load()} className="text-xs font-bold text-emerald-800">Actualiser</button></div>
        {claims.length === 0 ? <p className="rounded-xl bg-slate-50 p-4 text-xs text-slate-500">Aucune réclamation enregistrée.</p> : claims.map((claim) => <article key={claim.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3"><div className="flex items-start justify-between gap-2"><div><p className="text-xs font-bold text-slate-900">{claim.subject}</p><p className="mt-1 text-[10px] text-slate-500">{claim.tontine?.name ?? "Tontine"} · {new Date(claim.created_at).toLocaleDateString("fr-FR")}</p></div><span className="rounded-full bg-white px-2 py-1 text-[10px] font-bold text-slate-700">{claimStatus[claim.status]}</span></div><p className="mt-2 whitespace-pre-wrap text-xs text-slate-600">{claim.message}</p>{claim.resolution && <p className="mt-2 rounded-lg bg-emerald-50 p-2 text-[11px] text-emerald-900"><strong>Réponse du bureau :</strong> {claim.resolution}</p>}</article>)}
      </section>
    </div>
  </div>;
}

export function BureauWorkspaceView({ view }: { view: string }) {
  const [groups,setGroups]=useState<Group[]>([]);
  const [items,setItems]=useState<ContributionRow[]>([]);
  const [transactions,setTransactions]=useState<TransactionRow[]>([]);
  const [claims,setClaims]=useState<ClaimRow[]>([]);
  const [joinRequests,setJoinRequests]=useState<JoinRequestRow[]>([]);
  const [claimReplies,setClaimReplies]=useState<Record<string,string>>({});
  const [joinRejectInputs,setJoinRejectInputs]=useState<Record<string,string>>({});
  const [proofUrls,setProofUrls]=useState<Record<string,string>>({});
  const [rejectInputs,setRejectInputs]=useState<Record<string,string>>({});
  const [rateInputs,setRateInputs]=useState<Record<string,string>>({});
  const [loading,setLoading]=useState(true);
  const [busy,setBusy]=useState("");
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");
  const [tab,setTab]=useState("bureau-overview");

  const load=useCallback(async()=>{
    setLoading(true);setError("");
    try{
      const {groups:allGroups}=await loadMyGroups();
      const supabase=getSupabaseBrowserClient();
      const mine = allGroups.filter((group) => group.role === "president" || group.role === "treasurer");
      setGroups(mine);
      if(mine.length){
        const {data,error:queryError}=await supabase.from("contributions")
          .select("id,tontine_id,user_id,amount,currency,status,declared_at,proof_path,payment_method,payment_reference,period_label,rejection_reason,tontine:tontines(name),member:profiles!contributions_user_id_fkey(display_name)")
          .in("tontine_id",mine.map((g)=>g.id)).eq("status","declared").order("declared_at",{ascending:true});
        if(queryError)throw queryError;
        const rows = (data ?? []) as unknown as ContributionRow[];
        setItems(rows);
        const links: Record<string,string> = {};
        await Promise.all(rows.filter((row) => row.proof_path).map(async (row) => {
          const { data: signed } = await supabase.storage.from("tontine-proofs").createSignedUrl(row.proof_path as string, 300);
          if (signed?.signedUrl) links[row.id] = signed.signedUrl;
        }));
        setProofUrls(links);
        const { data: ledger, error: ledgerError } = await supabase.from("transactions")
          .select("id,tontine_id,type,amount,currency,description,reference,created_at,amount_cdf_equivalent,tontine:tontines(name)")
          .in("tontine_id", mine.map((g) => g.id)).order("created_at", { ascending: false }).limit(100);
        if (ledgerError) throw ledgerError;
        setTransactions((ledger ?? []) as unknown as TransactionRow[]);
        const { data: claimRows, error: claimsError } = await supabase.from("tontine_claims")
          .select("id,tontine_id,user_id,subject,message,status,resolution,created_at,member:profiles!tontine_claims_user_id_fkey(display_name),tontine:tontines(name)")
          .in("tontine_id", mine.map((g) => g.id)).in("status", ["open","in_review"]).order("created_at", { ascending: true });
        if (claimsError) throw claimsError;
        setClaims((claimRows ?? []) as unknown as ClaimRow[]);
        const { data: requests, error: requestsError } = await supabase.from("join_requests")
          .select("id,tontine_id,user_id,message,created_at,profile:profiles!join_requests_user_id_fkey(display_name),tontine:tontines(name)")
          .in("tontine_id", mine.map((g) => g.id)).eq("status", "pending").order("created_at", { ascending: true });
        if (requestsError) throw requestsError;
        setJoinRequests((requests ?? []) as unknown as JoinRequestRow[]);
      }else { setItems([]); setProofUrls({}); setTransactions([]); setClaims([]); setJoinRequests([]); }
    }catch(err){setError(messageOf(err));}
    finally{setLoading(false);}
  },[]);
  useEffect(()=>{void load();},[load]);
  useEffect(()=>{setTab(view);},[view]);
  useEffect(()=>{const onNavigation=(event:Event)=>{const detail=(event as CustomEvent<{space:string;view:string}>).detail;if(detail?.space!=="bureau")return;setTab(detail.view);};window.addEventListener("tontine:navigation-change",onNavigation);return()=>window.removeEventListener("tontine:navigation-change",onNavigation);},[]);

  const validate=async(item:ContributionRow,decision:"confirmed"|"rejected")=>{
    const reason=rejectInputs[item.id]?.trim()??"";
    if(decision==="rejected"&&!reason){setError("Indiquez un motif avant de rejeter la déclaration.");return;}
    setBusy(item.id);setError("");setNotice("");
    try{
      const supabase=getSupabaseBrowserClient();const {data:auth,error:authError}=await supabase.auth.getUser();if(authError)throw authError;if(!auth.user)throw new Error("Session expirée.");
      const update={status:decision,validated_by:auth.user.id,rejection_reason:decision==="rejected"?reason:null};
      const {error:updateError}=await supabase.from("contributions").update(update).eq("id",item.id).eq("status","declared");
      if(updateError)throw updateError;
      setNotice(decision==="confirmed"?"Cotisation confirmée. L’écriture comptable est créée automatiquement.":"Déclaration rejetée avec motif.");
      await load();
    }catch(err){setError(messageOf(err));}
    finally{setBusy("");}
  };
  const updateExchangeRate=async(group:Group)=>{
    if(group.role!=="president"){setError("Seul le président peut modifier le taux de change.");return;}
    const rate=Number(rateInputs[group.id]);
    if(!Number.isFinite(rate)||rate<=0||rate>1_000_000){setError("Le taux doit être un nombre supérieur à zéro et inférieur ou égal à 1 000 000.");return;}
    setBusy(group.id);setError("");setNotice("");
    try{
      const supabase=getSupabaseBrowserClient();
      const {data:auth,error:authError}=await supabase.auth.getUser();
      if(authError)throw authError;
      if(!auth.user)throw new Error("Session expirée. Reconnectez-vous.");
      const {data:activeRotation,error:rotationError}=await supabase.from("tontine_rotations")
        .select("id").eq("tontine_id",group.id).in("status",["active","paused"]).limit(1).maybeSingle();
      if(rotationError)throw rotationError;
      if(activeRotation)throw new Error("Le taux ne peut pas être modifié pendant une rotation active ou en pause.");
      const {error:updateError}=await supabase.from("tontines")
        .update({exchange_rate_cdf_per_usd:rate}).eq("id",group.id);
      if(updateError)throw updateError;
      setRateInputs((previous)=>({...previous,[group.id]:String(rate)}));
      setNotice(`Nouveau taux enregistré : 1 USD = ${rate.toLocaleString("fr-FR")} CDF. Les opérations précédentes conservent leur taux historique.`);
      await load();
    }catch(err){setError(messageOf(err));}
    finally{setBusy("");}
  };
  const decideJoinRequest=async(request:JoinRequestRow,status:"accepted"|"rejected")=>{
    const reason=joinRejectInputs[request.id]?.trim()??"";
    if(status==="rejected"&&reason.length<5){setError("Indiquez un motif d’au moins 5 caractères pour refuser la demande.");return;}
    setBusy(request.id);setError("");setNotice("");
    try{
      const {data:auth,error:authError}=await getSupabaseBrowserClient().auth.getUser();if(authError)throw authError;if(!auth.user)throw new Error("Session expirée.");
      const {error:updateError}=await getSupabaseBrowserClient().from("join_requests")
        .update({status,decision_by:auth.user.id,decision_reason:status==="rejected"?reason:null})
        .eq("id",request.id).eq("status","pending");
      if(updateError)throw updateError;
      setNotice(status==="accepted"?"Demande acceptée : le membre a été ajouté à la tontine.":"Demande d’adhésion refusée.");
      await load();
    }catch(err){setError(messageOf(err));}
    finally{setBusy("");}
  };
  const updateClaim=async(claim:ClaimRow,status:"in_review"|"resolved"|"rejected")=>{
    const resolution=claimReplies[claim.id]?.trim()??"";
    if(status!=="in_review"&&resolution.length<5){setError("Une réponse d’au moins 5 caractères est obligatoire pour clôturer la réclamation.");return;}
    setBusy(claim.id);setError("");setNotice("");
    try{
      const {data:auth,error:authError}=await getSupabaseBrowserClient().auth.getUser();if(authError)throw authError;if(!auth.user)throw new Error("Session expirée.");
      const update={status,assigned_to:auth.user.id,resolution:status==="in_review"?null:resolution};
      const {error:updateError}=await getSupabaseBrowserClient().from("tontine_claims").update(update).eq("id",claim.id).in("status",["open","in_review"]);
      if(updateError)throw updateError;
      setNotice(status==="in_review"?"Réclamation prise en charge.":"Réponse envoyée au membre et réclamation clôturée.");
      await load();
    }catch(err){setError(messageOf(err));}
    finally{setBusy("");}
  };
  const pendingCount=items.length;
  const currentTab=tab==="bureau-tresorier"?"cotisations":tab==="bureau-sensible"?"sensible":tab==="bureau-community"?"caisse":"overview";
  return <div className="space-y-5">
    <header className="flex flex-wrap items-start justify-between gap-3"><div><span className="rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-bold uppercase text-amber-800">Espace Président & Trésorier</span><h2 className="mt-2 text-xl font-extrabold text-slate-900">Gestion réelle des tontines</h2><p className="mt-1 text-xs text-slate-500">Données lues et modifiées dans Supabase, selon votre rôle dans chaque groupe.</p></div><button type="button" onClick={()=>void load()} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-emerald-800"><RefreshCw className="mr-1 inline h-3.5 w-3.5"/>Actualiser</button></header>
    <nav className="flex flex-wrap gap-2"><button onClick={()=>window.switchSubView?.("bureau","bureau-overview")} className={currentTab==="overview"?"rounded-xl bg-emerald-900 px-3 py-2 text-xs font-bold text-white":"rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"}>Vue générale</button><button onClick={()=>window.switchSubView?.("bureau","bureau-tresorier")} className={currentTab==="cotisations"?"rounded-xl bg-emerald-900 px-3 py-2 text-xs font-bold text-white":"rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"}>Cotisations à valider ({pendingCount})</button><button onClick={()=>window.switchSubView?.("bureau","bureau-sensible")} className={currentTab==="sensible"?"rounded-xl bg-emerald-900 px-3 py-2 text-xs font-bold text-white":"rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"}>Opérations sensibles</button><button onClick={()=>window.switchSubView?.("bureau","bureau-community")} className={currentTab==="caisse"?"rounded-xl bg-emerald-900 px-3 py-2 text-xs font-bold text-white":"rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"}>Caisse & opérations</button></nav>
    {error&&<p role="alert" className="rounded-xl bg-rose-50 p-3 text-xs text-rose-800">{error}</p>}{notice&&<p role="status" className="rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800">{notice}</p>}
    {loading?<p className="rounded-xl bg-white p-5 text-xs text-slate-500">Chargement…</p>:groups.length===0?<p className="rounded-xl border border-dashed border-slate-300 bg-white p-5 text-xs text-slate-600">Aucune tontine où vous êtes président ou trésorier. Les actions de gestion sont limitées à vos rôles réels.</p>:<>
      {currentTab==="overview"&&<div className="grid gap-3 sm:grid-cols-3"><article className="rounded-2xl border border-slate-200 bg-white p-4"><Users className="h-5 w-5 text-emerald-700"/><p className="mt-3 text-2xl font-extrabold">{groups.length}</p><p className="text-[11px] text-slate-500">Tontines gérées</p></article><article className="rounded-2xl border border-slate-200 bg-white p-4"><Clock3 className="h-5 w-5 text-amber-600"/><p className="mt-3 text-2xl font-extrabold">{pendingCount}</p><p className="text-[11px] text-slate-500">Déclarations à vérifier</p></article><article className="rounded-2xl border border-slate-200 bg-white p-4"><ShieldCheck className="h-5 w-5 text-emerald-700"/><p className="mt-3 text-sm font-extrabold">Contrôle actif</p><p className="text-[11px] text-slate-500">Validation par rôle et règles RLS</p></article></div>}
      {currentTab==="cotisations"&&<section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4"><h3 className="text-sm font-extrabold">Déclarations à vérifier</h3>{items.length===0?<p className="text-xs text-slate-500">Aucune déclaration en attente dans vos tontines.</p>:items.map((item)=> <article key={item.id} className="space-y-3 rounded-xl border border-slate-100 bg-slate-50 p-3"><div className="flex flex-wrap items-start justify-between gap-2"><div><p className="text-xs font-bold">{item.member?.display_name??"Membre"} · {item.tontine?.name??"Tontine"}</p><p className="mt-1 text-[11px] text-slate-500">{item.payment_method??"Paiement externe"} · {item.payment_reference??"Sans référence"}</p></div><strong className="text-sm">{money(Number(item.amount),item.currency)}</strong></div><div className="flex flex-wrap items-center gap-2">{item.proof_path && proofUrls[item.id] && <a href={proofUrls[item.id]} target="_blank" rel="noreferrer" className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11px] font-bold text-slate-700">Voir le justificatif</a>}<button disabled={busy===item.id} onClick={()=>void validate(item,"confirmed")} className="rounded-lg bg-emerald-800 px-3 py-2 text-[11px] font-bold text-white disabled:opacity-50"><CheckCircle2 className="mr-1 inline h-3.5 w-3.5"/>Confirmer</button></div><label className="block text-[11px] font-semibold text-slate-600">Motif de rejet<input value={rejectInputs[item.id]??""} onChange={(e)=>setRejectInputs((old)=>({...old,[item.id]:e.target.value}))} placeholder="Obligatoire si rejet" className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"/></label><button disabled={busy===item.id} onClick={()=>void validate(item,"rejected")} className="rounded-lg border border-rose-200 px-3 py-2 text-[11px] font-bold text-rose-700 disabled:opacity-50">Rejeter avec motif</button></article>)}</section>}
      {currentTab==="caisse"&&<section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4"><div className="flex items-center justify-between gap-2"><h3 className="text-sm font-extrabold">Demandes d’adhésion</h3><span className="text-[10px] text-slate-500">{joinRequests.length} en attente</span></div>{joinRequests.length===0?<p className="text-xs text-slate-500">Aucune demande d’adhésion à traiter.</p>:joinRequests.map((request)=><article key={request.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3"><div><p className="text-xs font-bold text-slate-900">{request.profile?.display_name??"Nouveau membre"}</p><p className="mt-1 text-[10px] text-slate-500">{request.tontine?.name??"Tontine"} · {new Date(request.created_at).toLocaleDateString("fr-FR")}</p>{request.message&&<p className="mt-1 text-[11px] text-slate-600">{request.message}</p>}<label className="mt-2 block text-[10px] font-semibold text-slate-600">Motif du refus (obligatoire si refus)<input value={joinRejectInputs[request.id]??""} onChange={(event)=>setJoinRejectInputs((old)=>({...old,[request.id]:event.target.value}))} maxLength={500} placeholder="Expliquez brièvement la décision" className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"/></label></div><div className="flex gap-2"><button disabled={busy===request.id} onClick={()=>void decideJoinRequest(request,"accepted")} className="rounded-lg bg-emerald-800 px-3 py-2 text-[11px] font-bold text-white disabled:opacity-50">Accepter</button><button disabled={busy===request.id} onClick={()=>void decideJoinRequest(request,"rejected")} className="rounded-lg border border-rose-200 bg-white px-3 py-2 text-[11px] font-bold text-rose-700 disabled:opacity-50">Refuser</button></div></article>)}</section>}
      {currentTab==="caisse"&&<section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4"><div className="flex items-center justify-between gap-2"><h3 className="text-sm font-extrabold">Réclamations des membres</h3><span className="text-[10px] text-slate-500">{claims.length} ouverte(s)</span></div>{claims.length===0?<p className="text-xs text-slate-500">Aucune réclamation à traiter.</p>:claims.map((claim)=><article key={claim.id} className="space-y-2 rounded-xl border border-slate-100 bg-slate-50 p-3"><div className="flex flex-wrap items-start justify-between gap-2"><div><p className="text-xs font-bold text-slate-900">{claim.subject}</p><p className="mt-1 text-[10px] text-slate-500">{claim.member?.display_name??"Membre"} · {claim.tontine?.name??"Tontine"} · {new Date(claim.created_at).toLocaleDateString("fr-FR")}</p></div><span className="rounded-full bg-white px-2 py-1 text-[10px] font-bold text-slate-700">{claim.status==="open"?"Ouverte":"En traitement"}</span></div><p className="whitespace-pre-wrap text-xs text-slate-600">{claim.message}</p>{claim.status==="open"&&<button disabled={busy===claim.id} onClick={()=>void updateClaim(claim,"in_review")} className="rounded-lg border border-emerald-200 bg-white px-3 py-2 text-[11px] font-bold text-emerald-800 disabled:opacity-50">Prendre en charge</button>}{claim.status==="in_review"&&<><label className="block text-[11px] font-semibold text-slate-600">Réponse au membre<textarea rows={2} maxLength={1800} value={claimReplies[claim.id]??""} onChange={(event)=>setClaimReplies((old)=>({...old,[claim.id]:event.target.value}))} className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs" placeholder="Expliquez la décision ou la solution apportée…"/></label><div className="flex flex-wrap gap-2"><button disabled={busy===claim.id} onClick={()=>void updateClaim(claim,"resolved")} className="rounded-lg bg-emerald-800 px-3 py-2 text-[11px] font-bold text-white disabled:opacity-50">Résoudre</button><button disabled={busy===claim.id} onClick={()=>void updateClaim(claim,"rejected")} className="rounded-lg border border-rose-200 bg-white px-3 py-2 text-[11px] font-bold text-rose-700 disabled:opacity-50">Clôturer sans suite</button></div></>}</article>)}</section>}
      {currentTab==="caisse"&&<section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4"><div className="flex items-center justify-between gap-2"><h3 className="text-sm font-extrabold">Journal comptable réel</h3><span className="text-[10px] text-slate-500">{transactions.length} écriture(s)</span></div>{transactions.length===0?<p className="text-xs text-slate-500">Aucune écriture comptable enregistrée pour le moment.</p>:transactions.map((entry)=><article key={entry.id} className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3"><div className="min-w-0"><p className="text-xs font-bold text-slate-900">{entry.type==="contribution"?"Cotisation confirmée":entry.type==="payout"?"Décaissement":"Opération"} · {entry.tontine?.name??"Tontine"}</p><p className="mt-1 text-[10px] text-slate-500">{entry.description??"Écriture comptable"} · {new Date(entry.created_at).toLocaleString("fr-FR")}</p>{entry.reference&&<p className="mt-1 text-[10px] text-slate-500">Référence : {entry.reference}</p>}</div><div className="text-right"><strong className={entry.type==="payout"?"text-sm text-rose-700":"text-sm text-emerald-800"}>{entry.type==="payout"?"−":"+"}{money(Number(entry.amount),entry.currency)}</strong>{entry.amount_cdf_equivalent!==null&&<p className="mt-1 text-[10px] text-slate-500">{money(Number(entry.amount_cdf_equivalent),"CDF")}</p>}</div></article>)}</section>}
      {currentTab==="sensible"&&<><section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4"><h3 className="text-sm font-extrabold">Taux de référence USD/CDF</h3><p className="text-xs text-slate-600">Le taux initial est de 1 USD = 2 850 CDF. Le président peut le modifier uniquement lorsqu&apos;aucune rotation n&apos;est active ou en pause. Chaque changement est historisé et notifié aux membres.</p>{groups.map((group)=><form key={group.id} onSubmit={(event)=>{event.preventDefault();void updateExchangeRate(group);}} className="flex flex-wrap items-end gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3"><div className="min-w-0 flex-1"><label className="block text-xs font-bold text-slate-700">{group.name} · 1 USD = <input type="number" required min="0.0001" max="1000000" step="0.01" value={rateInputs[group.id]??String(group.exchange_rate_cdf_per_usd)} onChange={(event)=>setRateInputs((previous)=>({...previous,[group.id]:event.target.value}))} disabled={group.role!=="president"} className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-bold disabled:bg-slate-100"/></label><p className="mt-1 text-[10px] text-slate-500">Taux actuel : {group.exchange_rate_cdf_per_usd.toLocaleString("fr-FR")} CDF · {group.role==="president"?"Président":"Lecture seule"}</p></div>{group.role==="president"?<button type="submit" disabled={busy===group.id} className="rounded-lg bg-emerald-800 px-3 py-2 text-xs font-bold text-white disabled:opacity-50">{busy===group.id?"Enregistrement…":"Enregistrer le taux"}</button>:<span className="text-[10px] text-slate-500">Seul le président peut modifier ce taux.</span>}</form>)}</section><section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4"><h3 className="text-sm font-extrabold">Règles de sécurité des opérations</h3><article className="rounded-xl bg-emerald-50 p-3"><p className="text-xs font-bold text-emerald-900">Devises prises en charge : CDF et USD</p><p className="mt-1 text-[11px] text-emerald-900">Chaque tontine conserve sa devise et son taux de référence au moment des opérations.</p></article><div className="space-y-2 text-xs text-slate-600"><p>• Le président choisit l’ordre officiel des bénéficiaires avant le démarrage du cycle.</p><p>• Dès que la rotation commence, les membres et les conditions financières sont verrouillés jusqu’à la fin du cycle.</p><p>• Un versement au bénéficiaire ne peut être enregistré qu’après confirmation de toutes les cotisations du tour.</p><p>• Chaque cotisation confirmée et chaque décaissement sont inscrits dans le journal comptable du groupe.</p><p>• Les paiements Mobile Money restent effectués hors de l’application jusqu’à l’intégration des opérateurs.</p></div></section></>}
    </>}
    <p className="text-[11px] text-slate-500">La validation d’une cotisation crée automatiquement une écriture comptable. Aucun paiement externe n’est initié par cette interface.</p>
  </div>;
}
