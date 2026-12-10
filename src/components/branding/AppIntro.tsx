"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

type IntroStep = "hidden" | "logo" | "message";

export function AppIntro() {
  const [step, setStep] = useState<IntroStep>("logo");

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem("tontine-plus-intro-seen") === "1") {
        setStep("hidden");
        return;
      }
      const messageTimer = window.setTimeout(() => setStep("message"), 1500);
      const closeTimer = window.setTimeout(() => {
        window.sessionStorage.setItem("tontine-plus-intro-seen", "1");
        setStep("hidden");
      }, 4700);
      return () => {
        window.clearTimeout(messageTimer);
        window.clearTimeout(closeTimer);
      };
    } catch {
      const timer = window.setTimeout(() => setStep("hidden"), 4700);
      return () => window.clearTimeout(timer);
    }
  }, []);

  if (step === "hidden") return null;

  return (
    <div className="app-intro fixed inset-0 z-[100] flex min-h-dvh items-center justify-center bg-white px-6 py-10 text-center" aria-live="polite" aria-label="Bienvenue dans Tontine Plus">
      <div className="mx-auto flex w-full max-w-2xl flex-col items-center">
        <Image src="/logo/tontine-plus-logo.jpg" alt="Tontine+ — Solidarité Financière en RDC" width={1440} height={855} priority className={step === "logo" ? "app-intro-logo app-intro-logo-only h-auto w-full max-w-[min(88vw,680px)] object-contain" : "app-intro-logo h-auto w-full max-w-[min(78vw,560px)] object-contain"} />
        {step === "message" && (
          <div className="app-intro-message mt-8 max-w-xl">
            <p className="text-xl font-extrabold leading-snug text-emerald-950 sm:text-2xl">Fini les cahiers perdus et les malentendus dans vos likelemba&nbsp;!</p>
            <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">Avec Tontine+, chaque cotisation est déclarée, vérifiée et visible par tout le groupe en toute transparence.</p>
          </div>
        )}
      </div>
    </div>
  );
}
