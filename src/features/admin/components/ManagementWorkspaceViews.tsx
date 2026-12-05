"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Activity, AlertTriangle, Check, CheckCircle2, ClipboardList, Crown, FileCheck2, LockKeyhole, Megaphone, ShieldCheck, Users, Wallet } from "lucide-react";
import { demoGroups } from "../../../mocks/groups";
import { applyLanguageToDocument, formatCdf, useAppCurrency, useAppLanguage } from "../../../lib/preferences";

declare global {
  interface Window {
    switchSubView?: (space: string, viewId: string) => void;
  }
}

type BureauTab = "bureau-overview" | "bureau-tresorier" | "bureau-sensible" | "bureau-community";
type AdminTab = "overview" | "users" | "groups" | "claims" | "audit" | "settings";
type ReviewStatus = "À vérifier" | "Confirmée" | "Rejetée";



const initialReviews = [
  { id: 1, member: "Bénédicte Lumbu", group: "Cotisation Association Kinshasa", amount: 71250, reference: "MPESA-BEN-77", status: "À vérifier" as ReviewStatus },
  { id: 2, member: "Cédric Mutombo", group: "Cagnotte Amis Gombe", amount: 142500, reference: "ORANGE-22", status: "Rejetée" as ReviewStatus },
  { id: 3, member: "Patrick Mukendi", group: "Tontine Likelemba Famille", amount: 285000, reference: "MPESA-01", status: "Confirmée" as ReviewStatus },
];

const initialSensitive = [
  { id: 1, title: "Modification de l'ordre des bénéficiaires (tours 5 et 6)", president: true, treasurer: false, approved: false },
  { id: 2, title: "Validation du décaissement du tour #4", president: false, treasurer: false, approved: false },
];

export function BureauWorkspaceView() {
  const currency = useAppCurrency();
  const [tab, setTab] = useState<BureauTab>("bureau-overview");
  const [reviews, setReviews] = useState(initialReviews);
  const [sensitive, setSensitive] = useState(initialSensitive);
  const [feedback, setFeedback] = useState("");
  const [selectedGroupId, setSelectedGroupId] = useState(String(demoGroups[0].id));
  const [announcementTitle, setAnnouncementTitle] = useState("");
  const [announcementBody, setAnnouncementBody] = useState("");
  const [announcements, setAnnouncements] = useState([{ id: 1, group: demoGroups[0].name, title: "Tour #4 : Sarah Kabongo", body: "Merci de déclarer vos cotisations avant le 9 décembre." }]);
  const [memberClaims, setMemberClaims] = useState([{ id: 1, subject: "Justificatif du tour #5 en attente", message: "J’ai envoyé ma capture M-Pesa ce matin.", status: "En cours" }]);

  useEffect(() => {
    const onTab = (event: Event) => {
      const next = (event as CustomEvent<string>).detail;
      if (next === "bureau-overview" || next === "bureau-tresorier" || next === "bureau-sensible" || next === "bureau-community") setTab(next);
    };
    window.addEventListener("tontine:bureau-tab", onTab);
    return () => window.removeEventListener("tontine:bureau-tab", onTab);
  }, []);

  const publishAnnouncement = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const group = demoGroups.find((item) => item.id === Number(selectedGroupId));
    if (!group || !announcementTitle.trim() || !announcementBody.trim()) return;
    setAnnouncements((current) => [{ id: Date.now(), group: group.name, title: announcementTitle.trim(), body: announcementBody.trim() }, ...current]);
    setAnnouncementTitle("");
    setAnnouncementBody("");
    setFeedback("Annonce publiée dans cette démonstration.");
  };

  const resolveMemberClaim = (id: number) => {
    setMemberClaims((current) => current.map((claim) => claim.id === id ? { ...claim, status: "Résolue" } : claim));
  };

  const updateReview = (id: number, status: ReviewStatus) => {
    setReviews((current) => current.map((item) => item.id === id ? { ...item, status } : item));
    setFeedback(status === "Confirmée" ? "Cotisation confirmée dans la démonstration." : "Déclaration rejetée dans la démonstration.");
  };

  const updateApproval = (id: number, role: "president" | "treasurer") => {
    setSensitive((current) => current.map((item) => {
      if (item.id !== id) return item;
      const updated = { ...item, [role]: !item[role] };
      return { ...updated, approved: updated.president && updated.treasurer };
    }));
  };

  return <div className="space-y-5">
    <header className="flex flex-wrap items-start justify-between gap-3"><div><span className="rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-bold uppercase text-amber-800">Espace Responsable</span><h2 className="mt-2 text-xl font-extrabold text-slate-900">Gestion des groupes</h2><p className="mt-1 text-xs text-slate-500">Outils du président et du trésorier. Toutes les actions sont simulées.</p></div><div className="rounded-xl bg-emerald-950 px-3 py-2 text-right text-white"><p className="text-[10px] text-emerald-200">Groupes suivis</p><p className="text-lg font-extrabold">{demoGroups.length}</p></div></header>
    <nav className="flex flex-wrap gap-2" aria-label="Navigation responsable">
      {([{id:"bureau-overview",label:"Vue Président",icon:Crown},{id:"bureau-tresorier",label:"Trésorerie",icon:Wallet},{id:"bureau-sensible",label:"Opérations sensibles",icon:LockKeyhole},{id:"bureau-community",label:"Annonces & réclamations",icon:Megaphone}] as const).map((item)=>{const Icon=item.icon;return <button key={item.id} type="button" aria-pressed={tab===item.id} onClick={()=>window.switchSubView?.("bureau", item.id)} className={tab===item.id?"flex items-center gap-2 rounded-xl bg-emerald-900 px-3.5 py-2.5 text-xs font-bold text-white":"flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-600"}><Icon className="h-4 w-4"/>{item.label}</button>;})}
    </nav>
    {tab === "bureau-overview" && <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{[
        {label:"Cotisations à vérifier",value:reviews.filter((x)=>x.status==="À vérifier").length,icon:FileCheck2},
        {label:"Membres en retard",value:demoGroups.flatMap((g)=>g.members).filter((m)=>m.status==="En retard").length,icon:AlertTriangle},
        {label:"Groupes actifs",value:demoGroups.length,icon:Users},
        {label:"Cotisations confirmées",value:reviews.filter((x)=>x.status==="Confirmée").length,icon:CheckCircle2},
      ].map((card)=>{const Icon=card.icon;return <article key={card.label} className="rounded-2xl border border-slate-200 bg-white p-4"><Icon className="h-5 w-5 text-emerald-700"/><p className="mt-3 text-2xl font-extrabold text-slate-900">{card.value}</p><p className="mt-1 text-[11px] text-slate-500">{card.label}</p></article>;})}</div>
      <section className="rounded-2xl border border-slate-200 bg-white p-4"><h3 className="text-sm font-extrabold text-slate-900">Membres à relancer</h3>{demoGroups.flatMap((group)=>group.members.filter((member)=>member.status==="En retard").map((member)=>({group:group.name,name:member.name,turn:member.turn}))).map((item)=><div key={item.group+item.name} className="flex items-center justify-between gap-3 border-t border-slate-100 py-3 text-xs"><div><p className="font-bold text-slate-800">{item.name}</p><p className="text-[10px] text-slate-500">{item.group} · Tour {item.turn}</p></div><span className="rounded-full bg-rose-100 px-2 py-1 text-[10px] font-bold text-rose-800">En retard</span></div>)}</section>
    </div>}
    {tab === "bureau-tresorier" && <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4"><div className="flex items-center justify-between gap-2"><div><h3 className="text-sm font-extrabold text-slate-900">Contrôle des cotisations</h3><p className="mt-1 text-[11px] text-slate-500">Vérifiez le montant et la référence avant de confirmer.</p></div><span className="rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-bold text-amber-800">{reviews.filter((x)=>x.status==="À vérifier").length} à traiter</span></div>
      {reviews.map((review)=><article key={review.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3"><div className="flex flex-wrap items-start justify-between gap-2"><div><p className="text-xs font-bold text-slate-900">{review.member}</p><p className="mt-1 text-[11px] text-slate-500">{review.group}</p></div><strong className="text-sm text-slate-900">{formatCdf(review.amount, currency)}</strong></div><p className="mt-2 text-[10px] text-slate-500">Référence : {review.reference}</p><div className="mt-3 flex flex-wrap items-center justify-between gap-2"><span className={review.status==="Confirmée"?"rounded-full bg-emerald-100 px-2 py-1 text-[10px] font-bold text-emerald-800":review.status==="Rejetée"?"rounded-full bg-rose-100 px-2 py-1 text-[10px] font-bold text-rose-800":"rounded-full bg-amber-100 px-2 py-1 text-[10px] font-bold text-amber-800"}>{review.status}</span>{review.status==="À vérifier"&&<div className="flex gap-2"><button type="button" onClick={()=>updateReview(review.id,"Rejetée")} className="rounded-lg border border-rose-200 px-3 py-1.5 text-[10px] font-bold text-rose-700">Rejeter</button><button type="button" onClick={()=>updateReview(review.id,"Confirmée")} className="rounded-lg bg-emerald-800 px-3 py-1.5 text-[10px] font-bold text-white">Confirmer</button></div>}</div></article>)}
      {feedback&&<p role="status" className="rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800">{feedback}</p>}
    </section>}
    {tab === "bureau-community" && <div className="grid gap-4 xl:grid-cols-2">
      <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
        <div><h3 className="text-sm font-extrabold text-slate-900">Publier une annonce</h3><p className="mt-1 text-[11px] text-slate-500">Informez les membres d’un groupe sur les échéances et les décisions</p></div>
        <form onSubmit={publishAnnouncement} className="space-y-3">
          <label className="block text-xs font-semibold text-slate-700">Groupe<select value={selectedGroupId} onChange={(event)=>setSelectedGroupId(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">{demoGroups.map((group)=><option key={group.id} value={group.id}>{group.name}</option>)}</select></label>
          <label className="block text-xs font-semibold text-slate-700">Titre<input required value={announcementTitle} onChange={(event)=>setAnnouncementTitle(event.target.value)} placeholder="Ex. Rappel de cotisation" className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5"/></label>
          <label className="block text-xs font-semibold text-slate-700">Message<textarea required value={announcementBody} onChange={(event)=>setAnnouncementBody(event.target.value)} rows={3} placeholder="Votre message aux membres..." className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5"/></label>
          <button type="submit" className="rounded-xl bg-emerald-800 px-4 py-2.5 text-xs font-bold text-white">Publier l’annonce</button>
        </form>
        {feedback && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800">{feedback}</p>}
        <div className="space-y-2">{announcements.map((item)=><article key={item.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3"><p className="text-[10px] font-bold text-emerald-700">{item.group}</p><h4 className="mt-1 text-xs font-extrabold text-slate-900">{item.title}</h4><p className="mt-1 text-xs text-slate-600">{item.body}</p></article>)}</div>
      </section>
      <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
        <div><h3 className="text-sm font-extrabold text-slate-900">Réclamations des membres</h3><p className="mt-1 text-[11px] text-slate-500">Suivez les demandes et clôturez celles qui sont traitées</p></div>
        {memberClaims.map((claim)=><article key={claim.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3"><div className="flex items-start justify-between gap-2"><div><p className="text-xs font-bold text-slate-900">{claim.subject}</p><p className="mt-1 text-[11px] text-slate-600">{claim.message}</p></div><span className="rounded-full bg-amber-100 px-2 py-1 text-[10px] font-bold text-amber-800">{claim.status}</span></div>{claim.status!=="Résolue"&&<button type="button" onClick={()=>resolveMemberClaim(claim.id)} className="mt-3 rounded-lg bg-slate-900 px-3 py-1.5 text-[10px] font-bold text-white">Marquer comme résolue</button>}</article>)}
      </section>
    </div>}
    {tab === "bureau-sensible" && <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4"><div><h3 className="text-sm font-extrabold text-slate-900">Double validation obligatoire</h3><p className="mt-1 text-[11px] text-slate-500">Une opération sensible ne peut être validée qu&apos;après accord du président et du trésorier.</p></div>
      {sensitive.map((item)=><article key={item.id} className="space-y-3 rounded-xl border border-slate-100 bg-slate-50 p-3"><div className="flex items-start justify-between gap-2"><p className="text-xs font-bold text-slate-800">{item.title}</p>{item.approved&&<span className="rounded-full bg-emerald-100 px-2 py-1 text-[10px] font-bold text-emerald-800">Validée</span>}</div><div className="grid gap-2 sm:grid-cols-2"><button type="button" aria-pressed={item.president} onClick={()=>updateApproval(item.id,"president")} className={item.president?"rounded-lg bg-emerald-100 px-3 py-2 text-xs font-bold text-emerald-800":"rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600"}><Crown className="mr-1 inline h-4 w-4"/> Accord Président : {item.president?"Oui":"Non"}</button><button type="button" aria-pressed={item.treasurer} onClick={()=>updateApproval(item.id,"treasurer")} className={item.treasurer?"rounded-lg bg-emerald-100 px-3 py-2 text-xs font-bold text-emerald-800":"rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600"}><Wallet className="mr-1 inline h-4 w-4"/> Accord Trésorier : {item.treasurer?"Oui":"Non"}</button></div>{item.approved&&<p className="text-[11px] font-semibold text-emerald-800">Double validation terminée dans la démo.</p>}</article>)}
    </section>}
  </div>;
}

const demoUsers = [
  {id:1,name:"Patrick Mukendi",email:"patrick@example.test",role:"Membre",status:"Actif"},
  {id:2,name:"Jean-Marc Mukendi",email:"jean-marc@example.test",role:"Président",status:"Actif"},
  {id:3,name:"Chantal Mbuyi",email:"chantal@example.test",role:"Trésorière",status:"Actif"},
  {id:4,name:"Cédric Mutombo",email:"cedric@example.test",role:"Membre",status:"Suspendu"},
];
const demoReports = [
  {id:1,title:"Justificatif rejeté contesté",group:"Cagnotte Amis Gombe",status:"Ouvert"},
  {id:2,title:"Retard récurrent signalé",group:"Tontine Likelemba Famille",status:"Ouvert"},
];

export function AdminWorkspaceView() {
  const currency = useAppCurrency();
  const language = useAppLanguage();
  const [tab,setTab]=useState<AdminTab>("overview");
  const [users,setUsers]=useState(demoUsers);
  const [reports,setReports]=useState(demoReports);
  const [settingsSaved,setSettingsSaved]=useState(false);

  useEffect(() => {
    const onAdminTab = (event: Event) => {
      const view = (event as CustomEvent<string>).detail;
      const tabByView: Record<string, AdminTab> = {
        "admin-overview": "overview",
        "admin-users": "users",
        "admin-groups": "groups",
        "admin-claims": "claims",
        "admin-audit": "audit",
        "admin-settings": "settings",
      };
      const nextTab = tabByView[view];
      if (nextTab) setTab(nextTab);
    };
    window.addEventListener("tontine:admin-tab", onAdminTab);
    return () => window.removeEventListener("tontine:admin-tab", onAdminTab);
  }, []);
  const nav: {id:AdminTab;label:string;icon:typeof Activity}[]=[
    {id:"overview",label:"Vue globale",icon:Activity},{id:"users",label:"Utilisateurs",icon:Users},{id:"groups",label:"Groupes",icon:ClipboardList},{id:"claims",label:"Réclamations",icon:AlertTriangle},{id:"audit",label:"Journal d'audit",icon:ShieldCheck},{id:"settings",label:"Paramètres",icon:LockKeyhole},
  ];
  return <div className="space-y-5">
    <header className="rounded-3xl bg-slate-950 p-5 text-white"><span className="rounded-full bg-amber-400/20 px-2.5 py-1 text-[10px] font-bold uppercase text-amber-300">Administration générale</span><h2 className="mt-2 text-xl font-extrabold">Supervision de TONTINE PLUS</h2><p className="mt-1 text-xs text-slate-300">Pilotage global, suivi des comptes et contrôle des activités de démonstration.</p></header>
    <nav className="flex gap-2 overflow-x-auto pb-1" aria-label="Navigation administration">{nav.map((item)=>{const Icon=item.icon;return <button key={item.id} type="button" aria-pressed={tab===item.id} onClick={()=>window.switchSubView?.("admin", `admin-${item.id}`)} className={tab===item.id?"flex shrink-0 items-center gap-2 rounded-xl bg-slate-900 px-3 py-2.5 text-xs font-bold text-white":"flex shrink-0 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-600"}><Icon className="h-4 w-4"/>{item.label}</button>;})}</nav>
    {tab==="overview"&&<div className="space-y-4"><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{[{label:"Utilisateurs",value:users.length},{label:"Groupes",value:demoGroups.length},{label:"Réclamations ouvertes",value:reports.filter((x)=>x.status==="Ouvert").length},{label:"Statut plateforme",value:"Démo"}].map((item)=><article key={item.label} className="rounded-2xl border border-slate-200 bg-white p-4"><p className="text-2xl font-extrabold text-slate-900">{item.value}</p><p className="mt-1 text-[11px] text-slate-500">{item.label}</p></article>)}</div><section className="rounded-2xl border border-slate-200 bg-white p-4"><h3 className="text-sm font-extrabold text-slate-900">Activité récente</h3>{["Déclaration de cotisation reçue","Annonce publiée dans Tontine Likelemba Famille","Cotisation confirmée par le trésorier"].map((line,i)=><div key={line} className="flex items-center gap-3 border-t border-slate-100 py-3 text-xs"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800">{i+1}</span>{line}</div>)}</section></div>}
    {tab==="users"&&<section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4"><div><h3 className="text-sm font-extrabold text-slate-900">Gestion des utilisateurs</h3><p className="mt-1 text-[11px] text-slate-500">Activation et suspension simulées, sans compte réel.</p></div>{users.map((user)=><article key={user.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 py-3"><div><p className="text-xs font-bold text-slate-900">{user.name}</p><p className="text-[10px] text-slate-500">{user.email} · {user.role}</p></div><button type="button" onClick={()=>setUsers((current)=>current.map((entry)=>entry.id===user.id?{...entry,status:entry.status==="Actif"?"Suspendu":"Actif"}:entry))} className={user.status==="Actif"?"rounded-lg bg-emerald-100 px-3 py-1.5 text-[10px] font-bold text-emerald-800":"rounded-lg bg-rose-100 px-3 py-1.5 text-[10px] font-bold text-rose-800"}>{user.status} · Modifier</button></article>)}</section>}
    {tab==="groups"&&<section className="overflow-hidden rounded-2xl border border-slate-200 bg-white"><div className="p-4"><h3 className="text-sm font-extrabold text-slate-900">Tous les groupes</h3></div><div className="overflow-x-auto"><table className="w-full min-w-[620px] text-left text-xs"><thead className="bg-slate-50 text-[10px] uppercase text-slate-500"><tr><th className="p-3">Groupe</th><th className="p-3">Type</th><th className="p-3">Membres</th><th className="p-3">Cotisation</th><th className="p-3">Responsable</th></tr></thead><tbody>{demoGroups.map((group)=><tr key={group.id} className="border-t border-slate-100"><td className="p-3 font-bold text-slate-800">{group.name}</td><td className="p-3 text-slate-600">{group.type}</td><td className="p-3 text-slate-600">{group.members.length}</td><td className="p-3 font-bold text-slate-800">{formatCdf(group.amountCdf, currency)}</td><td className="p-3 text-slate-600">{group.president}</td></tr>)}</tbody></table></div></section>}
    {tab==="claims"&&<section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4"><h3 className="text-sm font-extrabold text-slate-900">Réclamations et signalements</h3>{reports.map((report)=><article key={report.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-3"><div><p className="text-xs font-bold text-slate-800">{report.title}</p><p className="mt-1 text-[10px] text-slate-500">{report.group}</p></div>{report.status==="Ouvert"?<button type="button" onClick={()=>setReports((current)=>current.map((entry)=>entry.id===report.id?{...entry,status:"Clôturé"}:entry))} className="rounded-lg bg-slate-900 px-3 py-1.5 text-[10px] font-bold text-white">Clôturer</button>:<span className="rounded-full bg-emerald-100 px-2 py-1 text-[10px] font-bold text-emerald-800">Clôturé</span>}</article>)}</section>}
    {tab==="audit"&&<section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4"><h3 className="text-sm font-extrabold text-slate-900">Journal d&apos;audit de démonstration</h3>{["05/12 · Déclaration de cotisation enregistrée","04/12 · Annonce publiée par un responsable","02/12 · Cotisation confirmée par le trésorier","01/12 · Ordre des bénéficiaires consulté"].map((line,i)=><div key={line} className="flex items-center gap-3 border-t border-slate-100 py-3 text-xs"><span className="text-[10px] font-bold text-slate-400">0{i+1}</span>{line}</div>)}</section>}
    {tab==="settings"&&<section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4"><h3 className="text-sm font-extrabold text-slate-900">Paramètres généraux</h3><div className="grid gap-3 sm:grid-cols-2"><label className="text-xs font-semibold text-slate-700">Nom de la plateforme<input defaultValue="TONTINE PLUS" className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5"/></label><label className="text-xs font-semibold text-slate-700">Devise de référence<input value={currency} readOnly className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-100 px-3 py-2.5"/></label><label className="text-xs font-semibold text-slate-700">Langue principale<select value={language} onChange={(event)=>{const next = event.target.value === "ln" || event.target.value === "sw" ? event.target.value : "fr"; applyLanguageToDocument(next); window.changeLanguage?.(next);}} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5"><option value="fr">Français</option><option value="ln">Lingala</option><option value="sw">Swahili</option></select></label><label className="text-xs font-semibold text-slate-700">Zone géographique<input value="République démocratique du Congo" readOnly className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-100 px-3 py-2.5"/></label></div><button type="button" onClick={()=>setSettingsSaved(true)} className="rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white">Enregistrer les paramètres de démonstration</button>{settingsSaved&&<p role="status" className="text-xs font-semibold text-emerald-700"><Check className="mr-1 inline h-4 w-4"/>Paramètres enregistrés localement pour cette session.</p>}</section>}
  </div>;
}
