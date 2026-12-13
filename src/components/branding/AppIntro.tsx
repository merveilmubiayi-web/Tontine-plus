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
      const messageTimer = window.setTimeout(() => setStep("message"), 3000);
      const closeTimer = window.setTimeout(() => {
        window.sessionStorage.setItem("tontine-plus-intro-seen", "1");
        setStep("hidden");
      }, 6000);
      return () => {
        window.clearTimeout(messageTimer);
        window.clearTimeout(closeTimer);
      };
    } catch {
      const timer = window.setTimeout(() => setStep("hidden"), 6000);
      return () => window.clearTimeout(timer);
    }
  }, []);

  if (step === "hidden") return null;

  return (
    <div className="app-intro fixed inset-0 z-[100] flex min-h-dvh items-center justify-center bg-white px-0 py-0 text-center" aria-live="polite" aria-label="Bienvenue dans Tontine Plus">
      {step === "logo" ? (
        <Image src="/logo/tontine-plus-original.jpg" alt="Logo Tontine+" width={512} height={512} priority unoptimized className="h-full w-full object-contain" />
      ) : (
        <div className="mx-auto flex min-h-dvh w-full max-w-2xl items-center justify-center px-6 py-10">
          <p className="text-xl font-extrabold leading-snug text-emerald-950 sm:text-2xl">Fini les cahiers perdus et les malentendus dans vos likelemba ! Avec Tontine+, chaque cotisation est déclarée, vérifiée et visible par tout le groupe en toute transparence.</p>
        </div>
      )}
    </div>
  );
}
