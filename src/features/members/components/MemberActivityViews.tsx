"use client";

import { useMemo, useState, type FormEvent, type ChangeEvent } from "react";
import { CalendarDays, CheckCircle2, Clock3, FileUp, MessageSquareWarning, Send, Users } from "lucide-react";
import { demoGroups } from "../../../mocks/groups";
import { DEMO_CDF_PER_USD, formatCdf, useAppCurrency } from "../../../lib/preferences";

type ContributionStatus = "Confirmée" | "Déclarée" | "Rejetée" | "En attente de validation";
type Contribution = { id: number; groupId: number; amountCdf: number; operator: string; reference: string; date: string; status: ContributionStatus; proof: string };

const initialContributions: Contribution[] = [
  { id: 101, groupId: 1, amountCdf: 285000, operator: "M-Pesa", reference: "MPESA-01", date: "02 déc. 2026", status: "Confirmée", proof: "recu-mpesa.jpg" },
  { id: 102, groupId: 2, amountCdf: 71250, operator: "Airtel Money", reference: "AIRTEL-09", date: "28 nov. 2026", status: "Confirmée", proof: "recu-airtel.jpg" },
  { id: 103, groupId: 3, amountCdf: 142500, operator: "Orange Money", reference: "ORANGE-22", date: "15 nov. 2026", status: "Confirmée", proof: "recu-orange.jpg" },
  { id: 104, groupId: 2, amountCdf: 71250, operator: "M-Pesa", reference: "MPESA-BEN-77", date: "05 déc. 2026", status: "Déclarée", proof: "capture-mpesa.png" },
  { id: 105, groupId: 3, amountCdf: 142500, operator: "Orange Money", reference: "ORANGE-22", date: "03 déc. 2026", status: "Rejetée", proof: "capture-floue.jpg" },
];


const statusClass: Record<ContributionStatus, string> = {
  "Confirmée": "bg-emerald-100 text-emerald-800",
  "Déclarée": "bg-sky-100 text-sky-800",
  "En attente de validation": "bg-amber-100 text-amber-800",
  "Rejetée": "bg-rose-100 text-rose-800",
};

export function MemberContributionsView() {
  const currency = useAppCurrency();
  const money = (amount: number) => formatCdf(amount, currency);
  const [items, setItems] = useState(initialContributions);
  const [groupId, setGroupId] = useState(String(demoGroups[0].id));
  const [operator, setOperator] = useState("M-Pesa");
  const [amount, setAmount] = useState(String(demoGroups[0].amountCdf));
  const displayedAmount = currency === "USD" ? (Number(amount) / DEMO_CDF_PER_USD).toFixed(2) : amount;
  const displayedAmount = currency === "USD" ? (Number(amount) / DEMO_CDF_PER_USD).toFixed(2) : amount;
  const [reference, setReference] = useState("");
  const [proof, setProof] = useState("");
  const [notice, setNotice] = useState("");

  const onGroupChange = (value: string) => {
    setGroupId(value);
    const group = demoGroups.find((item) => item.id === Number(value));
    if (group) setAmount(String(group.amountCdf));
  };

  const onFileChange = (event: ChangeEvent<HTMLInputElement>) => setProof(event.target.files?.[0]?.name ?? "");

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!reference.trim()) return;
    const group = demoGroups.find((item) => item.id === Number(groupId));
    if (!group) return;
    setItems((current) => [{
      id: Date.now(), groupId: group.id, amountCdf: Number(amount), operator,
      reference: reference.trim(), date: "Aujourd'hui", status: "Déclarée", proof: proof || "Aucun fichier joint",
    }, ...current]);
    setReference("");
    setProof("");
    setNotice("Déclaration enregistrée dans cette démonstration. Elle attend la vérification du trésorier.");
  };

  return (
    <div className="space-y-5">
      <header>
        <h2 className="text-xl font-extrabold text-slate-900">Déclarer une cotisation</h2>
        <p className="mt-1 text-xs text-slate-500">Déclarez un paiement et suivez son statut. Une déclaration n&apos;est pas encore une cotisation confirmée.</p>
      </header>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <form onSubmit={submit} className="space-y-4 rounded-3xl border border-slate-200 bg-white p-5">
          <div>
            <label htmlFor="contribution-group" className="mb-1.5 block text-xs font-bold text-slate-700">Groupe concerné</label>
            <select id="contribution-group" value={groupId} onChange={(event) => onGroupChange(event.target.value)} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm">
              {demoGroups.map((group) => <option key={group.id} value={group.id}>{group.name}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="contribution-amount" className="mb-1.5 block text-xs font-bold text-slate-700">Montant versé ({currency})</label>
            <input id="contribution-amount" type="number" min={currency === "USD" ? "0.01" : "1"} step={currency === "USD" ? "0.01" : "1"} required value={displayedAmount} onChange={(event) => { const entered = Number(event.target.value); setAmount(String(currency === "USD" ? Math.round(entered * DEMO_CDF_PER_USD) : entered)); }} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-bold" />
          </div>
          <fieldset>
            <legend className="mb-2 text-xs font-bold text-slate-700">Canal de paiement</legend>
            <div className="grid grid-cols-3 gap-2">
              {["M-Pesa", "Airtel Money", "Orange Money"].map((name) => <button key={name} type="button" aria-pressed={operator === name} onClick={() => setOperator(name)} className={operator === name ? "rounded-xl border-2 border-emerald-700 bg-emerald-50 p-2 text-[11px] font-bold text-emerald-800" : "rounded-xl border border-slate-200 bg-white p-2 text-[11px] font-semibold text-slate-600"}>{name}</button>)}
            </div>
          </fieldset>
          <div>
            <label htmlFor="contribution-reference" className="mb-1.5 block text-xs font-bold text-slate-700">Référence de transaction</label>
            <input id="contribution-reference" required value={reference} onChange={(event) => setReference(event.target.value)} placeholder="Ex. MPESA-2026-00125" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label htmlFor="contribution-proof" className="mb-1.5 block text-xs font-bold text-slate-700">Justificatif (facultatif)</label>
            <label htmlFor="contribution-proof" className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3 text-xs text-slate-600 hover:border-emerald-400">
              <FileUp className="h-5 w-5 text-emerald-700" />
              <span className="min-w-0"><strong className="block text-slate-800">{proof || "Choisir une image ou un PDF"}</strong><span>Le fichier reste local dans cette démo.</span></span>
            </label>
            <input id="contribution-proof" type="file" accept="image/*,.pdf" onChange={onFileChange} className="sr-only" />
          </div>
          <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-4 py-3 text-sm font-bold text-white hover:bg-emerald-900"><Send className="h-4 w-4" /> Envoyer la déclaration</button>
          {notice && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800">{notice}</p>}
          <p className="text-[11px] leading-relaxed text-slate-500">Important : seul le trésorier peut confirmer le paiement après vérification. Aucun transfert d&apos;argent n&apos;est exécuté par cette interface.</p>
        </form>
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-sm font-extrabold text-slate-900">Historique de mes cotisations</h3><span className="text-[11px] text-slate-500">{items.length} opérations</span></div>
          <div className="space-y-2">
            {items.map((item) => {
              const group = demoGroups.find((entry) => entry.id === item.groupId);
              return <article key={item.id} className="rounded-2xl border border-slate-200 bg-white p-3.5">
                <div className="flex items-start justify-between gap-2"><div className="min-w-0"><p className="truncate text-xs font-bold text-slate-900">{group?.name ?? "Groupe"}</p><p className="mt-1 text-[11px] text-slate-500">{item.operator} · {item.date}</p></div><span className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-bold ${statusClass[item.status]}`}>{item.status}</span></div>
                <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5"><div><p className="text-sm font-extrabold text-slate-900">{money(item.amountCdf)}</p><p className="text-[10px] text-slate-500">Réf. {item.reference} · {item.proof}</p></div>{item.status === "Rejetée" && <span className="text-[10px] font-semibold text-rose-700">À régulariser</span>}</div>
              </article>;
            })}
          </div>
        </section>
      </div>
    </div>
  );
}

export function MemberScheduleView() {
  const currency = useAppCurrency();
  const money = (amount: number) => formatCdf(amount, currency);
  return <div className="space-y-5">
    <header><h2 className="text-xl font-extrabold text-slate-900">Échéances et ordre des bénéficiaires</h2><p className="mt-1 text-xs text-slate-500">Calendrier de démonstration des prochains versements et des tours.</p></header>
    <div className="grid gap-4 md:grid-cols-2">
      {demoGroups.map((group) => <article key={group.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="flex items-start justify-between gap-3 bg-emerald-950 p-4 text-white"><div><p className="text-[10px] font-bold uppercase tracking-wide text-emerald-300">{group.type}</p><h3 className="mt-1 text-sm font-extrabold">{group.name}</h3></div><CalendarDays className="h-5 w-5 text-amber-300" /></div>
        <div className="space-y-3 p-4"><div className="flex items-center justify-between rounded-xl bg-amber-50 p-3 text-xs text-amber-900"><span className="flex items-center gap-2"><Clock3 className="h-4 w-4" /> Prochaine échéance</span><strong>{group.nextDueDate}</strong></div>
          <div className="flex items-center justify-between text-xs"><span className="text-slate-500">Montant attendu</span><strong className="text-slate-900">{money(group.amountCdf)}</strong></div>
          <div className="flex items-center justify-between text-xs"><span className="text-slate-500">Bénéficiaire prévu</span><strong className="text-emerald-800">{group.nextBeneficiary}</strong></div>
          <div className="space-y-2 border-t border-slate-100 pt-3"><div className="flex items-center justify-between"><h4 className="text-xs font-extrabold text-slate-800">Ordre de passage</h4><span className="text-[10px] text-slate-500">Cycle {group.currentCycle}/{group.totalCycles}</span></div>
            {group.members.slice().sort((a,b)=>a.turn-b.turn).map((member) => <div key={member.turn} className="flex items-center gap-2 text-xs"><span className="flex h-6 w-6 items-center justify-center rounded-lg bg-slate-100 text-[10px] font-extrabold text-slate-700">#{member.turn}</span><span className="min-w-0 flex-1 truncate text-slate-700">{member.name}</span><span className="text-[10px] font-semibold text-slate-500">{member.status}</span></div>)}
          </div>
        </div>
      </article>)}
    </div>
  </div>;
}

export function MemberCommunityView() {
  const [claims, setClaims] = useState([{ id: 1, subject: "Justificatif du tour #5 en attente", message: "J'ai transmis ma capture M-Pesa.", status: "En cours" }]);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const members = useMemo(() => Array.from(new Set(demoGroups.flatMap((group) => group.members.map((member) => member.name)))), []);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setClaims((current) => [{ id: Date.now(), subject, message, status: "Envoyée" }, ...current]);
    setSubject("");
    setMessage("");
  };

  return <div className="space-y-5">
    <header><h2 className="text-xl font-extrabold text-slate-900">Membres et réclamations</h2><p className="mt-1 text-xs text-slate-500">Annuaire des participants et suivi des demandes envoyées.</p></header>
    <div className="grid gap-5 lg:grid-cols-2">
      <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4"><div className="flex items-center gap-2"><Users className="h-4 w-4 text-emerald-700" /><h3 className="text-sm font-extrabold text-slate-900">Annuaire des membres</h3><span className="ml-auto text-[10px] text-slate-500">{members.length} participants</span></div>
        {members.map((name, index) => <div key={name} className="flex items-center gap-3 border-t border-slate-100 py-2.5"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-50 text-xs font-extrabold text-emerald-800">{name.split(" ").map((part)=>part[0]).slice(0,2).join("")}</span><div className="min-w-0 flex-1"><p className="truncate text-xs font-bold text-slate-800">{name}</p><p className="text-[10px] text-slate-500">{index % 2 === 0 ? "Membre actif" : "Participant"}</p></div><CheckCircle2 className="h-4 w-4 text-emerald-600" /></div>)}
      </section>
      <div className="space-y-4">
        <form onSubmit={submit} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4"><div className="flex items-center gap-2"><MessageSquareWarning className="h-4 w-4 text-amber-600" /><h3 className="text-sm font-extrabold text-slate-900">Nouvelle réclamation</h3></div>
          <input required value={subject} onChange={(event)=>setSubject(event.target.value)} placeholder="Objet de la réclamation" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs" />
          <textarea required rows={3} value={message} onChange={(event)=>setMessage(event.target.value)} placeholder="Décrivez votre problème..." className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs" />
          <button className="flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-bold text-white hover:bg-amber-600"><Send className="h-4 w-4" /> Envoyer</button>
        </form>
        <section className="space-y-2 rounded-2xl border border-slate-200 bg-white p-4"><h3 className="text-sm font-extrabold text-slate-900">Mes réclamations</h3>
          {claims.map((claim)=> <article key={claim.id} className="rounded-xl bg-slate-50 p-3"><div className="flex items-start justify-between gap-2"><p className="text-xs font-bold text-slate-800">{claim.subject}</p><span className="shrink-0 rounded-full bg-amber-100 px-2 py-1 text-[10px] font-bold text-amber-800">{claim.status}</span></div><p className="mt-1 text-[11px] text-slate-600">{claim.message}</p></article>)}
        </section>
      </div>
    </div>
  </div>;
}
