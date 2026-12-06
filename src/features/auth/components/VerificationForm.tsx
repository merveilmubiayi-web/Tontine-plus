"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, Smartphone } from "lucide-react";
import type { AppLanguage } from "../../../lib/preferences";

const messages = {
  fr: {
    back: "Retour à l’inscription",
    eyebrow: "Sécurité du compte",
    title: "Vérifiez votre numéro",
    intro: "Un code à 6 chiffres sera envoyé par SMS pour confirmer que ce numéro vous appartient.",
    phone: "Numéro de téléphone",
    placeholder: "+243 8XX XXX XXX",
    code: "Code de vérification",
    hint: "Saisissez le code reçu par SMS",
    submit: "Vérifier le numéro",
    notReadyTitle: "Service SMS pas encore connecté",
    notReady: "Cet écran est prêt côté interface, mais aucun SMS n’est envoyé et aucun code ne peut être validé pour le moment. La connexion à Supabase Auth et à un fournisseur SMS sera nécessaire.",
    signIn: "Aller à la connexion",
  },
  ln: {
    back: "Zonga na kokoma",
    eyebrow: "Bobateli ya compte",
    title: "Tala numéro na yo",
    intro: "Code ya mituya 6 ekotindama na SMS mpo na kondimisa ete numéro oyo ezali ya yo.",
    phone: "Numéro ya telefone",
    placeholder: "+243 8XX XXX XXX",
    code: "Code ya bondimi",
    hint: "Koma code oyo ozwi na SMS",
    submit: "Kondimisa numéro",
    notReadyTitle: "Service SMS ekɔtisami naino te",
    notReady: "Écran oyo esili na interface, kasi SMS etindami te mpe code moko ekoki kondimama te sikoyo. Esengeli kokangisa Supabase Auth mpe fournisseur SMS.",
    signIn: "Kokende na connexion",
  },
  sw: {
    back: "Rudi kwenye usajili",
    eyebrow: "Usalama wa akaunti",
    title: "Thibitisha nambari yako",
    intro: "Msimbo wa tarakimu 6 utatumwa kwa SMS ili kuthibitisha kuwa nambari hii ni yako.",
    phone: "Nambari ya simu",
    placeholder: "+243 8XX XXX XXX",
    code: "Msimbo wa uthibitisho",
    hint: "Weka msimbo uliopokea kwa SMS",
    submit: "Thibitisha nambari",
    notReadyTitle: "Huduma ya SMS bado haijaunganishwa",
    notReady: "Skrini hii iko tayari upande wa kiolesura, lakini hakuna SMS inayotumwa na hakuna msimbo unaoweza kuthibitishwa kwa sasa. Supabase Auth na mtoa huduma wa SMS wanahitaji kuunganishwa.",
    signIn: "Nenda kwenye kuingia",
  },
} as const;

export function VerificationForm() {
  const [language, setLanguage] = useState<AppLanguage>("fr");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const saved = window.localStorage.getItem("tontine-language");
    setLanguage(saved === "ln" || saved === "sw" ? saved : "fr");
  }, []);

  const t = messages[language];
  const maskedPhone = useMemo(() => {
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 7) return phone;
    return phone.slice(0, Math.max(0, phone.length - 4)) + "••••";
  }, [phone]);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotice(t.notReady);
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">
      <div className="w-full max-w-xl overflow-hidden rounded-[30px] border border-slate-200 bg-white shadow-2xl shadow-emerald-950/10">
        <div className="bg-emerald-950 px-7 py-8 text-white sm:px-10">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-700 text-amber-300"><ShieldCheck className="h-7 w-7" /></div>
          <p className="mt-6 text-[10px] font-extrabold uppercase tracking-[0.18em] text-amber-300">{t.eyebrow}</p>
          <h1 className="mt-2 text-2xl font-black sm:text-3xl">{t.title}</h1>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-emerald-100/80">{t.intro}</p>
        </div>
        <section className="p-6 sm:p-10">
          <Link href="/inscription" className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-emerald-800"><ArrowLeft className="h-4 w-4" />{t.back}</Link>
          <form onSubmit={submit} className="mt-7 space-y-5">
            <div>
              <label htmlFor="verification-phone" className="mb-1.5 block text-xs font-bold text-slate-700">{t.phone}</label>
              <div className="relative">
                <Smartphone className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input id="verification-phone" type="tel" inputMode="tel" autoComplete="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder={t.placeholder} className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-3.5 text-sm outline-none focus:border-emerald-600" />
              </div>
            </div>
            {phone.trim().length > 0 && <p className="text-xs text-slate-500">Numéro saisi : <span className="font-bold text-slate-700">{maskedPhone}</span></p>}
            <div>
              <label htmlFor="verification-code" className="mb-1.5 block text-xs font-bold text-slate-700">{t.code}</label>
              <input id="verification-code" name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="••••••" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-4 text-center text-xl font-extrabold tracking-[0.55em] outline-none focus:border-emerald-600" />
              <p className="mt-1.5 text-xs text-slate-400">{t.hint}</p>
            </div>
            <button type="submit" disabled={code.length !== 6 || phone.trim().length < 8} className="w-full rounded-xl bg-emerald-800 px-4 py-3.5 text-sm font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-40">{t.submit}</button>
          </form>
          {notice && <p role="status" className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">{notice}</p>}
          <div role="status" className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4">
            <p className="text-xs font-extrabold text-amber-950">{t.notReadyTitle}</p>
            <p className="mt-1.5 text-xs leading-relaxed text-amber-900">{t.notReady}</p>
          </div>
          <Link href="/connexion" className="mt-5 block text-center text-xs font-extrabold text-emerald-700 hover:underline">{t.signIn}</Link>
        </section>
      </div>
    </main>
  );
}
