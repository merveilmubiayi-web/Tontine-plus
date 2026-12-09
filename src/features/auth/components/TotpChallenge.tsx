"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, ShieldCheck } from "lucide-react";
import { getSupabaseBrowserClient } from "../../../lib/supabase/client";
import { applyLanguageToDocument, observeLanguageChanges, type AppLanguage } from "../../../lib/preferences";

export function TotpChallenge() {
  const router = useRouter();
  const [factorId, setFactorId] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const saved = window.localStorage.getItem("tontine-language");
    const language: AppLanguage = saved === "ln" || saved === "sw" ? saved : "fr";
    observeLanguageChanges();
    applyLanguageToDocument(language);
    let active = true;
    const initialize = async () => {
      try {
        const supabase = getSupabaseBrowserClient();
        const { data: session, error: sessionError } = await supabase.auth.getSession();
        if (sessionError) throw sessionError;
        if (!session.session) {
          router.replace("/connexion");
          return;
        }

        const { data: assurance, error: assuranceError } =
          await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
        if (assuranceError) throw assuranceError;
        if (assurance.currentLevel === "aal2") {
          router.replace("/");
          return;
        }

        const { data: factors, error: factorsError } = await supabase.auth.mfa.listFactors();
        if (factorsError) throw factorsError;
        const verifiedFactor = factors.totp.find((factor) => factor.status === "verified");
        if (!verifiedFactor) {
          router.replace("/securite/mfa");
          return;
        }
        if (active) setFactorId(verifiedFactor.id);
      } catch (error) {
        if (active) {
          setMessage(error instanceof Error ? error.message : "Impossible de préparer la vérification.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void initialize();
    return () => { active = false; };
  }, [router]);

  const verifyCode = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!factorId || !/^\d{6,8}$/.test(code)) {
      setMessage("Saisissez le code à 6 ou 8 chiffres de Google Authenticator.");
      return;
    }

    setBusy(true);
    setMessage("");
    try {
      const supabase = getSupabaseBrowserClient();
      const { data: challenge, error: challengeError } =
        await supabase.auth.mfa.challenge({ factorId });
      if (challengeError) throw challengeError;

      const { error: verifyError } = await supabase.auth.mfa.verify({
        factorId,
        challengeId: challenge.id,
        code,
      });
      if (verifyError) throw verifyError;

      const { data: assurance, error: assuranceError } =
        await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (assuranceError) throw assuranceError;
      if (assurance.currentLevel !== "aal2") {
        throw new Error("La session n’a pas atteint le niveau de sécurité requis. Réessayez.");
      }

      router.replace("/");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Le code n’a pas été accepté.");
      setCode("");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">
      <section className="w-full max-w-md space-y-6 rounded-[28px] border border-slate-200 bg-white p-6 shadow-xl shadow-emerald-950/5 sm:p-8">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-800">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-emerald-700">Protection du compte</p>
          <h1 className="mt-2 text-2xl font-black text-slate-900">Vérification en deux étapes</h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Ouvrez Google Authenticator et saisissez le code temporaire affiché pour TONTINE PLUS.
          </p>
        </div>

        {loading ? (
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <LoaderCircle className="h-4 w-4 animate-spin" /> Préparation de la vérification…
          </div>
        ) : (
          <form onSubmit={verifyCode} className="space-y-4">
            <label htmlFor="totp-login-code" className="block text-xs font-bold text-slate-700">
              Code de vérification
            </label>
            <input
              id="totp-login-code"
              name="totp-code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6,8}"
              maxLength={8}
              required
              autoFocus
              value={code}
              onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 8))}
              placeholder="000000"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-center text-2xl font-black tracking-[0.45em] outline-none focus:border-emerald-600"
            />
            <button
              type="submit"
              disabled={busy || !factorId || code.length < 6}
              className="w-full rounded-xl bg-emerald-800 px-4 py-3.5 text-sm font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy ? "Vérification…" : "Vérifier et continuer"}
            </button>
          </form>
        )}

        {message && (
          <p role="alert" aria-live="polite" className="rounded-xl border border-red-100 bg-red-50 p-3 text-xs leading-relaxed text-red-900">
            {message}
          </p>
        )}
        <p className="text-xs leading-relaxed text-slate-500">
          Ne communiquez jamais ce code, même à une personne qui prétend travailler pour TONTINE PLUS.
        </p>
      </section>
    </main>
  );
}
