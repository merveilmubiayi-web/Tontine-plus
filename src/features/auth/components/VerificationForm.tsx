"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ShieldCheck, Smartphone } from "lucide-react";
import { applyLanguageToDocument, observeLanguageChanges, translateText, type AppLanguage } from "../../../lib/preferences";
import { getSupabaseBrowserClient } from "../../../lib/supabase/client";

const messages = {
  fr: {
    back: "Retour à l’inscription", eyebrow: "Sécurité du compte", title: "Vérifiez votre numéro",
    intro: "Saisissez le code à 6 chiffres envoyé par SMS pour confirmer que ce numéro vous appartient.",
    phone: "Numéro de téléphone", placeholder: "+243 8XX XXX XXX", code: "Code de vérification",
    hint: "Saisissez le code reçu par SMS", submit: "Vérifier le numéro", resend: "Renvoyer le code SMS",
    success: "Numéro vérifié. Votre session est ouverte.", signIn: "Aller à la connexion",
  },
  ln: {
    back: "Zonga na kokoma", eyebrow: "Bobateli ya compte", title: "Tala numéro na yo",
    intro: "Koma code ya mituya 6 oyo batindeli yo na SMS mpo na kondimisa numéro na yo.",
    phone: "Numéro ya telefone", placeholder: "+243 8XX XXX XXX", code: "Code ya bondimi",
    hint: "Koma code oyo ozwi na SMS", submit: "Kondimisa numéro", resend: "Tinda lisusu code ya SMS",
    success: "Numéro endimami. Session na yo efungwami.", signIn: "Kokende na connexion",
  },
  sw: {
    back: "Rudi kwenye usajili", eyebrow: "Usalama wa akaunti", title: "Thibitisha nambari yako",
    intro: "Weka msimbo wa tarakimu 6 uliotumwa kwa SMS ili kuthibitisha kuwa nambari hii ni yako.",
    phone: "Nambari ya simu", placeholder: "+243 8XX XXX XXX", code: "Msimbo wa uthibitisho",
    hint: "Weka msimbo uliopokea kwa SMS", submit: "Thibitisha nambari", resend: "Tuma tena msimbo wa SMS",
    success: "Nambari imethibitishwa. Akaunti yako imefunguliwa.", signIn: "Nenda kwenye kuingia",
  },
  lua: {
    back: "Mutu na kokoma", eyebrow: "Bobateli bwa konti", title: "Tala numéro wa nge",
    intro: "Kota code ya mituya 6 batumidi mu SMS sambu na kundimisa nde numéro yayi kele ya nge.",
    phone: "Nimero ya telefone", placeholder: "+243 8XX XXX XXX", code: "Code ya kukankamika",
    hint: "Kota code yina nge me baka mu SMS", submit: "Kukankamika nimero", resend: "Tinda diaka code ya SMS",
    success: "Nimero me kindisama. Session na nge me funguka.", signIn: "Kota na konti",
  },
  kg: {
    back: "Vutuka na kusonika", eyebrow: "Lutaninu ya konti", title: "Tala nimero na nge",
    intro: "Tula code ya bansinga 6 yina batindidi na SMS sambu na kundimisa nde nimero yayi kele ya nge.",
    phone: "Nimero ya telefone", placeholder: "+243 8XX XXX XXX", code: "Code ya kukindisa",
    hint: "Tula code yina nge me baka na SMS", submit: "Kindisa nimero", resend: "Tinda diaka code ya SMS",
    success: "Nimero me kindisama. Session na nge me funguka.", signIn: "Kota na konti",
  },
} as const;

export function VerificationForm() {
  const router = useRouter();
  const [language, setLanguage] = useState<AppLanguage>("fr");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem("tontine-language");
    const next: AppLanguage = saved === "ln" || saved === "sw" || saved === "lua" || saved === "kg" ? saved : "fr";
    setLanguage(next);
    observeLanguageChanges();
    applyLanguageToDocument(next);
    const onLanguageChange = (event: Event) => {
      const value = (event as CustomEvent<AppLanguage>).detail;
      setLanguage(value === "ln" || value === "sw" || value === "lua" || value === "kg" ? value : "fr");
    };
    window.addEventListener("tontine:language-change", onLanguageChange);
    const queryPhone = new URLSearchParams(window.location.search).get("phone");
    if (queryPhone) setPhone(queryPhone);
    return () => window.removeEventListener("tontine:language-change", onLanguageChange);
  }, []);

  const t = messages[language as keyof typeof messages] ?? messages.fr;
  const maskedPhone = useMemo(() => {
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 7) return phone;
    return `${phone.slice(0, Math.max(0, phone.length - 4))}••••`;
  }, [phone]);

  const verify = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotice("");
    const normalizedPhone = phone.trim().replace(/[ ().-]/g, "");
    if (!/^\+[1-9]\d{7,14}$/.test(normalizedPhone)) {
      setNotice(translateText("Entrez le numéro international utilisé lors de l’inscription.", language));
      return;
    }
    if (!/^\d{6}$/.test(code)) {
      setNotice(translateText("Le code doit contenir exactement 6 chiffres.", language));
      return;
    }

    setBusy(true);
    try {
      const { data, error } = await getSupabaseBrowserClient().auth.verifyOtp({
        phone: normalizedPhone,
        token: code,
        type: "sms",
      });
      if (error) throw error;
      if (!data.session) throw new Error(translateText("Le code a été accepté, mais aucune session n’a été créée. Essayez de vous connecter.", language));
      setNotice(t.success);
      router.replace("/");
    } catch (error) {
      setNotice(translateText(error instanceof Error ? error.message : "Impossible de vérifier ce code.", language));
    } finally {
      setBusy(false);
    }
  };

  const resend = async () => {
    setNotice("");
    setBusy(true);
    try {
      const normalizedPhone = phone.trim().replace(/[ ().-]/g, "");
      const { error } = await getSupabaseBrowserClient().auth.resend({ type: "sms", phone: normalizedPhone });
      if (error) throw error;
      setNotice(translateText("Un nouveau code SMS a été demandé. Respectez le délai anti-spam avant une autre demande.", language));
    } catch (error) {
      setNotice(translateText(error instanceof Error ? error.message : "Impossible de renvoyer le code.", language));
    } finally {
      setBusy(false);
    }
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
          <form onSubmit={verify} className="mt-7 space-y-5">
            <div>
              <label htmlFor="verification-phone" className="mb-1.5 block text-xs font-bold text-slate-700">{t.phone}</label>
              <div className="relative">
                <Smartphone className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input id="verification-phone" type="tel" inputMode="tel" autoComplete="tel" required value={phone} onChange={(event) => setPhone(event.target.value)} placeholder={t.placeholder} className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-3.5 text-sm outline-none focus:border-emerald-600" />
              </div>
            </div>
            {phone.trim().length > 0 && <p className="text-xs text-slate-500">{translateText("Numéro saisi :", language)} <span className="font-bold text-slate-700">{maskedPhone}</span></p>}
            <div>
              <label htmlFor="verification-code" className="mb-1.5 block text-xs font-bold text-slate-700">{t.code}</label>
              <input id="verification-code" name="code" required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="••••••" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-4 text-center text-xl font-extrabold tracking-[0.55em] outline-none focus:border-emerald-600" />
              <p className="mt-1.5 text-xs text-slate-400">{t.hint}</p>
            </div>
            <button type="submit" disabled={busy || code.length !== 6 || phone.trim().length < 8} className="w-full rounded-xl bg-emerald-800 px-4 py-3.5 text-sm font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-40">{busy ? translateText("Vérification…", language) : t.submit}</button>
            <button type="button" onClick={resend} disabled={busy || phone.trim().length < 8} className="w-full rounded-xl border border-emerald-200 px-4 py-3 text-xs font-extrabold text-emerald-800 disabled:opacity-40">{t.resend}</button>
          </form>
          {notice && <p role="status" aria-live="polite" className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-950">{notice}</p>}
          <Link href="/connexion" className="mt-5 block text-center text-xs font-extrabold text-emerald-700 hover:underline">{t.signIn}</Link>
        </section>
      </div>
    </main>
  );
}
