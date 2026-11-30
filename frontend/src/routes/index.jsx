import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import SiteHeader from "@/components/site/SiteHeader";
import Hero from "@/components/site/Hero";
import KnowTrama from "@/components/site/KnowTrama";
import Features from "@/components/site/Features";
import HowItWorks from "@/components/site/HowItWorks";
import Showcase from "@/components/site/Showcase";
import ImpactBand from "@/components/site/ImpactBand";
import SiteFooter from "@/components/site/SiteFooter";
import CookieBanner from "@/components/site/CookieBanner";
import EntryDialog from "@/components/site/EntryDialog";
import { startDemoSession } from "@/lib/demoStore";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "TRAMA · Inteligência comercial para confecções do Agreste" },
      {
        name: "description",
        content:
          "Vendas organizadas, indicadores claros e tendências para confecções de Santa Cruz do Capibaribe, Toritama, Caruaru e região.",
      },
    ],
  }),
  component: LandingPage,
});

function LandingPage() {
  const navigate = useNavigate();
  const [entry, setEntry] = useState({ open: false, tab: "demo" });

  const open = (tab) => setEntry({ open: true, tab });
  const close = () => setEntry((prev) => ({ ...prev, open: false }));

  const startDemo = (profile) => {
    startDemoSession(profile);
    close();
    navigate({ to: "/app" });
  };

  return (
    <div className="min-h-screen bg-site-canvas">
      <SiteHeader onEnter={() => open("demo")} onSignUp={() => open("owner")} />
      <main>
        <Hero onSignUp={() => open("owner")} onDemo={() => open("demo")} />
        <KnowTrama onSignUp={() => open("owner")} />
        <Features />
        <HowItWorks />
        <Showcase onDemo={() => open("demo")} />
        <ImpactBand onDemo={() => open("demo")} />
      </main>
      <SiteFooter />
      <CookieBanner />
      <EntryDialog
        open={entry.open}
        initialTab={entry.tab}
        onOpenChange={(value) => setEntry((prev) => ({ ...prev, open: value }))}
        onStartDemo={startDemo}
        onGoRegister={() => {
          close();
          navigate({ to: "/register" });
        }}
        onGoLogin={() => {
          close();
          navigate({ to: "/login" });
        }}
      />
    </div>
  );
}