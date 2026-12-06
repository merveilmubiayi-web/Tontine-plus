"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, ShieldCheck } from "lucide-react";
import type { AppLanguage } from "../../../lib/preferences";
import { getSupabaseBrowserClient } from "../../../lib/supabase/client";

type AuthMode = "login" | "register" | "reset";

function normalizeRdcPhone(value: string) {
  const trimmed = value.trim();
  const digits = trimmed.replace(/\D/g, "");
  if (trimmed.startsWith("+")) return `+${digits}`;
  if (digits.startsWith("243")) return `+${digits}`;
  if (digits.startsWith("0")) return `+243${digits.slice(1)}`;
  if (digits.length === 9) return `+243${digits}`;
  return `+${digits}`;
}

function friendlyAuthError(message: string) {
  const lower = message.toLowerCase();
  if (lower.includes("phone provider is not enabled") || lower.includes("sms provider")) {
    return "Supabase Auth est joignable, mais le fournisseur SMS n’est pas encore configuré. Activez Phone dans Authentication > Providers et configurez un fournisseur SMS.";
  }
  if (lower.includes("invalid login credentials")) return "Numéro ou mot de passe incorrect.";
  if (lower.includes("phone not confirmed")) return "Votre numéro n’est pas encore vérifié. Terminez la vérification par SMS.";
  if (lower.includes("rate limit") || lower.includes("too many requests")) return "Trop de tentatives. Patientez avant de demander un nouveau code.";
  if (lower.includes("password should be at least")) return "Le mot de passe doit contenir au moins 8 caractères.";
  return message;
}

export function AuthForm({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [resetCode, setResetCode] = useState("");
  const [resetOtpSent, setResetOtpSent] = useState(false);
  const [loginMfaFactorId, setLoginMfaFactorId] = useState("");
  const [loginMfaChallengeId, setLoginMfaChallengeId] = useState("");
  const [loginMfaCode, setLoginMfaCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [language, setLanguage] = useState<AppLanguage>("fr");

  useEffect(() => {
    const saved = window.localStorage.getItem("tontine-language");
    const next: AppLanguage = saved === "ln" || saved === "sw" ? saved : "fr";
    setLanguage(next);
    document.documentElement.lang = next;
  }, []);

  const lingala = language === "ln";
  const swahili = language === "sw";
  const t = (fr: string, ln: string, sw: string = fr) => swahili ? sw : lingala ? ln : fr;
  const changeLanguage = (next: AppLanguage) => {
    setLanguage(next);
    window.localStorage.setItem("tontine-language", next);
    document.documentElement.lang = next;
    window.dispatchEvent(new CustomEvent("tontine:language-change", { detail: next }));
  };
  const authCopy = {
    login: { eyebrow: t("Bon retour", "Boyei malamu lisusu", "Karibu tena"), title: t("Connectez-vous", "Kota na compte", "Ingia kwenye akaunti"), description: t("Retrouvez vos groupes, cotisations et échéances.", "Zwa lisusu bituluku, mbongo ya lisungi mpe mikolo ya kofuta.", "Fikia vikundi vyako, michango na tarehe za malipo."), action: t("Se connecter", "Kokota", "Ingia") },
    register: { eyebrow: t("Rejoignez TONTINE PLUS", "Yaka na TONTINE PLUS", "Jiunge na TONTINE PLUS"), title: t("Créer un compte", "Kosala compte", "Fungua akaunti"), description: t("Votre numéro de téléphone sera votre identifiant principal.", "Numéro ya telefone na yo ekozala elembo ya kokota.", "Nambari yako ya simu itakuwa kitambulisho chako kikuu."), action: t("Créer mon compte", "Kosala compte na ngai", "Fungua akaunti yangu") },
    reset: { eyebrow: t("Récupération", "Kozongisa compte", "Urejeshaji wa akaunti"), title: t("Mot de passe oublié ?", "Obosani mot de passe ?", "Umesahau nenosiri?"), description: t("Recevez un code SMS pour définir un nouveau mot de passe.", "Yamba code SMS mpo na kotya mot de passe ya sika.", "Pokea msimbo wa SMS ili kuweka nenosiri jipya."), action: t("Envoyer le code SMS", "Kotinda code SMS", "Tuma msimbo wa SMS") },
  }[mode];

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");

    if (mode === "login" && loginMfaFactorId && loginMfaChallengeId) {
      if (!/^\\d{6,8}$/.test(loginMfaCode)) {
        setMessage("Saisissez le code à 6 ou 8 chiffres de votre application d’authentification.");
        return;
      }
      setBusy(true);
      try {
        const supabase = getSupabaseBrowserClient();
        const { error } = await supabase.auth.mfa.verify({
          factorId: loginMfaFactorId,
          challengeId: loginMfaChallengeId,
          code: loginMfaCode,
        });
        if (error) throw error;
        await supabase.auth.refreshSession();
        router.replace("/");
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "Code d’authentification invalide.");
      } finally {
        setBusy(false);
      }
      return;
    }

    const normalizedPhone = normalizeRdcPhone(phone);
    if (!/^\+[1-9]\d{7,14}$/.test(normalizedPhone)) {
      setMessage("Entrez un numéro valide au format international, par exemple +243 812 345 678.");
      return;
    }

    if (mode !== "reset" && password.length < 8) {
      setMessage("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }
    if (mode === "register" && password !== confirmation) {
      setMessage("Les deux mots de passe ne correspondent pas.");
      return;
    }

    setBusy(true);
    try {
      const supabase = getSupabaseBrowserClient();

      if (mode === "register") {
        const { data, error } = await supabase.auth.signUp({
          phone: normalizedPhone,
          password,
          options: {
            channel: "sms",
            data: email.trim() ? { contact_email: email.trim() } : {},
          },
        });
        if (error) throw error;
        if (!data.user) throw new Error("Supabase n’a pas retourné de compte utilisateur.");
        if (data.session) {
          router.replace("/");
          return;
        }
        router.push(`/verification?phone=${encodeURIComponent(normalizedPhone)}`);
        return;
      }

      if (mode === "login") {
        const { data, error } = await supabase.auth.signInWithPassword({
          phone: normalizedPhone,
          password,
        });
        if (error) throw error;
        if (!data.session) throw new Error("La connexion n’a pas créé de session. Réessayez.");
        const { data: factors, error: factorsError } = await supabase.auth.mfa.listFactors();
        if (factorsError) throw factorsError;
        const verifiedTotp = factors.totp.find((factor) => factor.status === "verified");
        if (verifiedTotp) {
          const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({
            factorId: verifiedTotp.id,
          });
          if (challengeError) throw challengeError;
          setLoginMfaFactorId(verifiedTotp.id);
          setLoginMfaChallengeId(challenge.id);
          setMessage("Confirmez votre connexion avec le code de votre application d’authentification.");
          return;
        }
        router.replace("/");
        return;
      }

      if (!resetOtpSent) {
        const { error } = await supabase.auth.signInWithOtp({
          phone: normalizedPhone,
          options: { shouldCreateUser: false, channel: "sms" },
        });
        if (error) throw error;
        setResetOtpSent(true);
        setMessage("Code envoyé si ce numéro correspond à un compte. Saisissez le code SMS et votre nouveau mot de passe.");
        return;
      }

      if (!/^\d{6}$/.test(resetCode)) {
        throw new Error("Le code SMS doit contenir 6 chiffres.");
      }
      if (password.length < 8 || password !== confirmation) {
        throw new Error("Saisissez deux fois le même nouveau mot de passe (8 caractères minimum).");
      }
      const { error: verifyError } = await supabase.auth.verifyOtp({
        phone: normalizedPhone,
        token: resetCode,
        type: "sms",
      });
      if (verifyError) throw verifyError;
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) throw updateError;
      setMessage("Mot de passe mis à jour. Votre session est ouverte.");
      router.replace("/");
    } catch (error) {
      const raw = error instanceof Error ? error.message : "Une erreur inattendue est survenue.";
      setMessage(friendlyAuthError(raw));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-[32px] border border-slate-200 bg-white shadow-2xl shadow-emerald-950/10 md:grid-cols-[0.9fr_1.1fr]">
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-emerald-950 p-10 text-white md:flex">
          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full border-[36px] border-white/5" />
          <div className="absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-emerald-700/30" />
          <div className="relative"><div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-700 text-3xl font-black text-amber-300">+</div><h1 className="mt-5 text-3xl font-black tracking-tight">TONTINE<span className="text-amber-400"> PLUS</span></h1><p className="mt-2 text-sm text-emerald-200">{t("Likelemba & cotisations en RDC", "Likelemba mpe ba cotisations na RDC")}</p></div>
          <div className="relative space-y-4"><div className="flex items-center gap-3"><ShieldCheck className="h-5 w-5 text-amber-300" /><p className="text-sm font-semibold">{t("Transparence des cotisations", "Polele ya ba cotisations")}</p></div><p className="text-sm leading-relaxed text-emerald-100/80">{t("Suivez les déclarations, les validations et l’ordre des bénéficiaires dans un espace clair.", "Landela masakola, bondimi mpe molongo ya bato bakozwa mbongo na esika moko ya polele.")}</p><p className="text-xs text-emerald-300">Français · Lingala · Kiswahili · CDF / USD</p></div>
        </aside>
        <section className="p-6 sm:p-10">
          <div className="flex items-center justify-between gap-3"><Link href="/" className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-emerald-800"><ArrowLeft className="h-4 w-4" /> {t("Retour à l’application", "Zonga na application")}</Link><div id="auth-language-select" role="group" aria-label="Langue" className="inline-flex shrink-0 items-center gap-1 rounded-full border border-slate-200 bg-slate-50 p-1"><button type="button" aria-label="Français" aria-pressed={language === "fr"} onClick={() => changeLanguage("fr")} className={`rounded-full px-2.5 py-1 text-xs font-bold ${language === "fr" ? "bg-emerald-800 text-white" : "text-slate-600"}`}>FR</button><button type="button" aria-label="Lingala" aria-pressed={language === "ln"} onClick={() => changeLanguage("ln")} className={`rounded-full px-2.5 py-1 text-xs font-bold ${language === "ln" ? "bg-emerald-800 text-white" : "text-slate-600"}`}>LIN</button><button type="button" aria-label="Kiswahili" aria-pressed={language === "sw"} onClick={() => changeLanguage("sw")} className={`rounded-full px-2.5 py-1 text-xs font-bold ${language === "sw" ? "bg-emerald-800 text-white" : "text-slate-600"}`}>SW</button></div></div>
          <div className="mt-8"><p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-emerald-700">{authCopy.eyebrow}</p><h2 className="mt-2 text-2xl font-extrabold text-slate-900">{authCopy.title}</h2><p className="mt-2 text-sm text-slate-500">{authCopy.description}</p></div>
          <form onSubmit={submit} className="mt-7 space-y-4">
            {mode === "login" && loginMfaFactorId ? (
              <div>
                <label htmlFor="login-mfa-code" className="mb-1.5 block text-xs font-bold text-slate-700">Code de l’application d’authentification</label>
                <input id="login-mfa-code" required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6,8}" maxLength={8} value={loginMfaCode} onChange={(event) => setLoginMfaCode(event.target.value.replace(/\\D/g, "").slice(0, 8))} placeholder="000000" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-center text-xl font-bold tracking-[0.4em] outline-none focus:border-emerald-600" />
                <button type="button" onClick={() => { setLoginMfaFactorId(""); setLoginMfaChallengeId(""); setLoginMfaCode(""); setMessage(""); }} className="mt-2 text-xs font-bold text-emerald-700 hover:underline">Revenir à la connexion</button>
              </div>
            ) : (
            <>
            <div><label htmlFor="auth-phone" className="mb-1.5 block text-xs font-bold text-slate-700">{t('Numéro de téléphone', 'Numéro ya telefone', 'Nambari ya simu')}</label><input id="auth-phone" name="phone" required autoComplete="tel" inputMode="tel" value={phone} onChange={(event) => setPhone(event.target.value)} pattern="^[+0-9][0-9 ().-]{7,19}$" maxLength={22} title={t("Entrez un numéro de téléphone valide", "Kotisa numéro ya telefone ya solo")} placeholder="+243 8XX XXX XXX" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm outline-none focus:border-emerald-600" /></div>
            {mode === "register" && <div><label htmlFor="auth-email" className="mb-1.5 block text-xs font-bold text-slate-700">{t('Adresse e-mail (facultatif)', 'Adresse e-mail (soki olingi)', 'Barua pepe (si lazima)')}</label><input id="auth-email" name="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="exemple@email.com" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm outline-none focus:border-emerald-600" /></div>}
            {mode === "reset" && resetOtpSent && <div><label htmlFor="reset-code" className="mb-1.5 block text-xs font-bold text-slate-700">{t("Code reçu par SMS", "Code oyo ozwaki na SMS", "Msimbo uliopokea kwa SMS")}</label><input id="reset-code" required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} value={resetCode} onChange={(event) => setResetCode(event.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="123456" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-center text-lg font-bold tracking-[0.4em] outline-none focus:border-emerald-600" /></div>}
            {(mode !== "reset" || resetOtpSent) && <div><label htmlFor="auth-password" className="mb-1.5 block text-xs font-bold text-slate-700">{mode === "reset" ? t("Nouveau mot de passe", "Mot de passe ya sika", "Nenosiri jipya") : t("Mot de passe", "Mot de passe", "Nenosiri")}</label><div className="relative"><input id="auth-password" name="password" required minLength={8} type={showPassword ? "text" : "password"} autoComplete={mode === "login" ? "current-password" : "new-password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder={t("8 caractères minimum", "Bilembo ata 8", "Angalau herufi 8")} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 pr-12 text-sm outline-none focus:border-emerald-600" /><button type="button" aria-label={showPassword ? t("Masquer le mot de passe", "Kobomba mot de passe", "Ficha nenosiri") : t("Afficher le mot de passe", "Komonisa mot de passe", "Onyesha nenosiri")} onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></div></div>}
            {(mode === "register" || (mode === "reset" && resetOtpSent)) && <div><label htmlFor="auth-confirm-password" className="mb-1.5 block text-xs font-bold text-slate-700">{t('Confirmer le mot de passe', 'Kondimisa mot de passe', 'Thibitisha nenosiri')}</label><input id="auth-confirm-password" name="password-confirmation" required minLength={8} type="password" autoComplete="new-password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm outline-none focus:border-emerald-600" /></div>}
            {mode === "login" && <div className="text-right"><Link href="/mot-de-passe" className="text-xs font-bold text-emerald-700 hover:underline">{t("Mot de passe oublié ?", "Obosani mot de passe ?")}</Link></div>}
            <button type="submit" disabled={busy} className="w-full rounded-xl bg-emerald-800 px-4 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-emerald-900/10 hover:bg-emerald-900 disabled:cursor-wait disabled:opacity-60">{busy ? t("Traitement en cours…", "Ezali kosala…") : mode === "reset" && resetOtpSent ? t("Vérifier le code et changer le mot de passe", "Kotala code mpe kobongola mot de passe") : authCopy.action}</button>
            </>
            )}
            {message && <p role="status" aria-live="polite" className="rounded-xl border border-emerald-100 bg-emerald-50 p-3 text-xs leading-relaxed text-emerald-900">{message}</p>}
          </form>
          {mode !== "reset" && <p className="mt-6 text-center text-xs text-slate-500">{mode === "login" ? t("Vous n'avez pas encore de compte ?", "Ozali naino na compte te ?") : t("Vous avez déjà un compte ?", "Ozali déjà na compte ?")} <Link href={mode === "login" ? "/inscription" : "/connexion"} className="font-extrabold text-emerald-700 hover:underline">{mode === "login" ? t("Créer un compte", "Kosala compte") : t("Se connecter", "Kokota")}</Link></p>}
        </section>
      </div>
    </main>
  );
}
