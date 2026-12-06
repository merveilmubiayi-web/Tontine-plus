"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, LoaderCircle, ShieldCheck } from "lucide-react";
import { getSupabaseBrowserClient } from "../../../lib/supabase/client";

export function TotpSetup() {
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [factorId, setFactorId] = useState("");
  const [qrCode, setQrCode] = useState("");
  const [secret, setSecret] = useState("");
  const [code, setCode] = useState("");
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const supabase = getSupabaseBrowserClient();
        const { data: session } = await supabase.auth.getSession();
        if (!session.session) {
          if (active) setMessage("Connectez-vous avant de configurer votre authentification renforcée.");
          return;
        }
        const { data, error } = await supabase.auth.mfa.listFactors();
        if (error) throw error;
        const existing = data.totp.find((factor) => factor.status === "verified");
        if (active && existing) {
          setFactorId(existing.id);
          setVerified(true);
        }
      } catch (error) {
        if (active) setMessage(error instanceof Error ? error.message : "Impossible de vérifier vos facteurs MFA.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  const beginEnrollment = async () => {
    setBusy(true);
    setMessage("");
    try {
      const { data, error } = await getSupabaseBrowserClient().auth.mfa.enroll({
        factorType: "totp",
        friendlyName: "TONTINE PLUS — authentification renforcée",
      });
      if (error) throw error;
      setFactorId(data.id);
      setQrCode(data.totp.qr_code);
      setSecret(data.totp.secret);
      setMessage("Scannez le QR code avec une application d’authentification, puis saisissez le code généré.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "L’enrôlement TOTP a échoué.");
    } finally {
      setBusy(false);
    }
  };

  const verifyEnrollment = async () => {
    if (!/^\\d{6,8}$/.test(code)) {
      setMessage("Saisissez le code à 6 ou 8 chiffres affiché dans votre application.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const supabase = getSupabaseBrowserClient();
      const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({ factorId });
      if (challengeError) throw challengeError;
      const { error } = await supabase.auth.mfa.verify({ factorId, challengeId: challenge.id, code });
      if (error) throw error;
      await supabase.auth.refreshSession();
      setVerified(true);
      setQrCode("");
      setSecret("");
      setCode("");
      setMessage("Authentification renforcée activée et vérifiée. Conservez votre application d’authentification en lieu sûr.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Le code TOTP n’a pas été accepté.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">
      <section className="w-full max-w-xl space-y-6 rounded-[28px] border border-slate-200 bg-white p-6 shadow-xl shadow-emerald-950/5 sm:p-8">
        <Link href="/" className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-emerald-800"><ArrowLeft className="h-4 w-4" /> Retour à TONTINE PLUS</Link>
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-800"><ShieldCheck className="h-6 w-6" /></div>
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-emerald-700">Sécurité du compte</p>
          <h1 className="mt-2 text-2xl font-black text-slate-900">Authentification à deux facteurs</h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">Configurez une application TOTP telle que Google Authenticator, Microsoft Authenticator ou 1Password. Le code change régulièrement et ne doit être communiqué à personne.</p>
        </div>
        {loading ? (
          <div className="flex items-center gap-2 text-sm text-slate-500"><LoaderCircle className="h-4 w-4 animate-spin" /> Vérification du compte…</div>
        ) : verified ? (
          <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" /><div><p className="font-bold">Un facteur TOTP est vérifié.</p><p className="mt-1 text-xs leading-relaxed">La session devra atteindre AAL2 pour ouvrir les fonctions Super Administrateur. L’inscription à la MFA ne confère aucun rôle administratif.</p></div></div>
        ) : qrCode ? (
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm font-bold text-slate-800">1. Scannez ce QR code</p>
            <div className="mx-auto flex w-fit rounded-xl bg-white p-3"><img src={qrCode.startsWith("data:") ? qrCode : `data:image/svg+xml;utf8,${encodeURIComponent(qrCode)}`} alt="QR code d’enrôlement TOTP" className="h-52 w-52" /></div>
            <p className="text-xs font-semibold text-slate-600">Clé à saisir manuellement si le scan ne fonctionne pas :</p>
            <code className="block break-all rounded-lg border border-slate-200 bg-white p-3 text-xs font-bold tracking-wider text-slate-900">{secret}</code>
            <p className="text-xs leading-relaxed text-amber-800">Ne partagez pas cette clé. Elle ne sera plus affichée après vérification.</p>
            <label htmlFor="totp-code" className="block text-xs font-bold text-slate-700">2. Code de votre application</label>
            <input id="totp-code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6,8}" maxLength={8} value={code} onChange={(event) => setCode(event.target.value.replace(/\\D/g, "").slice(0, 8))} placeholder="000000" className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-center text-xl font-black tracking-[0.45em] outline-none focus:border-emerald-600" />
            <button type="button" onClick={verifyEnrollment} disabled={busy} className="w-full rounded-xl bg-emerald-800 px-4 py-3 text-sm font-extrabold text-white disabled:opacity-60">{busy ? "Vérification…" : "Vérifier et activer le TOTP"}</button>
          </div>
        ) : (
          <button type="button" onClick={beginEnrollment} disabled={busy} className="w-full rounded-xl bg-emerald-800 px-4 py-3.5 text-sm font-extrabold text-white disabled:opacity-60">{busy ? "Préparation…" : "Configurer mon application d’authentification"}</button>
        )}
        {message && <p role="status" aria-live="polite" className="rounded-xl border border-emerald-100 bg-emerald-50 p-3 text-xs leading-relaxed text-emerald-900">{message}</p>}
        <p className="text-xs leading-relaxed text-slate-500">Activer le TOTP ne suffit pas à devenir Super Administrateur. L’accès dépend aussi d’une autorisation explicite inscrite côté base de données.</p>
      </section>
    </main>
  );
}
