"use client";

import { useEffect, useState } from "react";

type IntroStep = "logo" | "message" | "hidden";

export function AppIntro() {
  const [step, setStep] = useState<IntroStep>("logo");

  useEffect(() => {
    const messageTimer = window.setTimeout(() => setStep("message"), 3000);
    const closeTimer = window.setTimeout(() => setStep("hidden"), 6000);
    return () => {
      window.clearTimeout(messageTimer);
      window.clearTimeout(closeTimer);
    };
  }, []);

  if (step === "hidden") return null;

  return (
    <section
      className="app-intro"
      role="dialog"
      aria-modal="true"
      aria-label="Bienvenue dans Tontine Plus"
      style={{
        position: "fixed", inset: 0, zIndex: 2147483000,
        display: "flex", alignItems: "center", justifyContent: "center",
        width: "100vw", height: "100vh", minHeight: "100dvh",
        margin: 0, padding: 0, overflow: "hidden",
        backgroundColor: "#ffffff", color: "#064e3b",
        textAlign: "center", boxSizing: "border-box",
        fontFamily: "Inter, Arial, sans-serif",
      }}
    >
      {step === "logo" ? (
        <img
          className="app-intro-logo app-intro-logo-only"
          src="https://github.com/user-attachments/assets/12f940ab-0571-463b-8ad9-d25117157334"
          alt="Logo original Tontine+"
          width="1024"
          height="1024"
          fetchPriority="high"
          draggable={false}
          style={{
            display: "block",
            width: "min(88vw, 720px)",
            height: "min(88vw, 720px)",
            maxWidth: "88vw",
            maxHeight: "88dvh",
            objectFit: "contain",
            objectPosition: "center",
            margin: 0,
            padding: 0,
          }}
        />
      ) : (
        <div className="app-intro-message" style={{ width: "100%", maxWidth: "760px", margin: "0 auto", padding: "32px 24px", boxSizing: "border-box" }}>
          <p style={{ margin: 0, color: "#064e3b", fontSize: "clamp(22px, 5vw, 34px)", fontWeight: 800, lineHeight: 1.45, letterSpacing: "-0.02em", textShadow: "none" }}>
            Fini les cahiers perdus et les malentendus dans vos likelemba ! Avec Tontine+, chaque cotisation est déclarée, vérifiée et visible par tout le groupe en toute transparence.
          </p>
        </div>
      )}
    </section>
  );
}
