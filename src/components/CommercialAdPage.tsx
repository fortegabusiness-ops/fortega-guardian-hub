import { Link } from "@tanstack/react-router";
import { ArrowRight, Camera, Check, ClipboardList, KeyRound, Phone, Settings2 } from "lucide-react";
import logo from "@/assets/fortega-logo-white.webp.asset.json";
import { AD_PAGES, type CommercialAdService } from "@/lib/ad-pages";
import { CommercialAdForm } from "./CommercialAdForm";

export function CommercialAdPage({ service }: { service: CommercialAdService }) {
  const page = AD_PAGES[service];
  const ServiceIcon = service === "cctv" ? Camera : KeyRound;
  const icons = [ServiceIcon, Settings2, ClipboardList];
  return <>
    <header className="border-b border-border bg-ink">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-5 md:px-8">
        <img src={logo.url} alt="Fortega" width={1920} height={348} className="h-auto w-32 sm:w-44" />
        <a href="tel:+18888691679" className="inline-flex items-center gap-2 text-sm font-semibold"><Phone className="h-4 w-4 text-brand-glow" aria-hidden="true" /><span>(888) 869-1679</span></a>
      </div>
    </header>
    <section data-track-area="hero" className="relative overflow-hidden border-b border-border bg-ink">
      <div className="pointer-events-none absolute inset-y-0 right-0 w-1/2 bg-linear-to-l from-brand/15 to-transparent" />
      <div className="relative mx-auto grid max-w-7xl items-start gap-8 px-4 py-10 md:px-8 md:py-16 lg:grid-cols-12 lg:gap-14">
        <div className="min-w-0 lg:col-span-7 lg:py-4">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-glow">{page.eyebrow}</p>
          <h1 className="mt-5 font-display text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">{page.heading}<span className="mt-3 block text-brand-glow">{page.highlight}</span></h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">{page.intro}</p>
          <ul className="mt-7 space-y-4">{page.bullets.map(bullet => <li key={bullet} className="flex items-start gap-3"><Check className="mt-0.5 h-5 w-5 shrink-0 text-brand-glow" aria-hidden="true" /><span className="text-sm sm:text-base">{bullet}</span></li>)}</ul>
          <div className="mt-8 flex flex-wrap gap-3"><a href="#enquiry" className="inline-flex items-center gap-2 rounded-lg bg-brand px-5 py-3.5 text-sm font-semibold text-brand-foreground">Request a Site Assessment<ArrowRight className="h-4 w-4" aria-hidden="true" /></a><a href="tel:+18888691679" className="inline-flex items-center gap-2 rounded-lg border border-border px-5 py-3.5 text-sm font-semibold"><Phone className="h-4 w-4" aria-hidden="true" />Call Fortega</a></div>
          <div className="mt-9 flex items-start gap-4 rounded-xl border border-border bg-surface/50 p-5"><ServiceIcon className="h-7 w-7 shrink-0 text-brand-glow" aria-hidden="true" /><div><h2 className="font-display text-lg font-semibold">New system or existing setup?</h2><p className="mt-2 text-sm leading-relaxed text-muted-foreground">Start with what your property needs. We can assess your project remotely using site details, drawings or layouts.</p></div></div>
        </div>
        <div className="min-w-0 lg:col-span-5"><CommercialAdForm service={service} /></div>
      </div>
    </section>
    <section className="mx-auto max-w-7xl px-4 py-14 md:px-8 md:py-20">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-glow">Planned around your business</p>
      <h2 className="mt-4 max-w-3xl font-display text-3xl font-bold tracking-tight sm:text-4xl">{page.sectionTitle}</h2>
      <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">{page.sectionIntro}</p>
      <div className="mt-9 grid gap-5 md:grid-cols-3">{page.cards.map((card, index) => {
        const Icon = icons[index] ?? ServiceIcon;
        return <div key={card.title} className="rounded-xl border border-border bg-surface p-6"><Icon className="h-7 w-7 text-brand-glow" aria-hidden="true" /><h3 className="mt-5 font-display text-xl font-semibold">{card.title}</h3><p className="mt-3 text-sm leading-relaxed text-muted-foreground">{card.text}</p></div>;
      })}</div>
    </section>
    <section className="border-y border-border bg-surface/40"><div className="mx-auto grid max-w-7xl gap-8 px-4 py-14 md:px-8 md:py-16 lg:grid-cols-2 lg:gap-16">
      <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-glow">A clear starting point</p><h2 className="mt-4 font-display text-3xl font-bold">From enquiry to a practical plan.</h2><p className="mt-4 leading-relaxed text-muted-foreground">Equipment, installation and project arrangements are confirmed after reviewing your requirements.</p></div>
      <ol className="space-y-6">{[
        { title: "Tell us about your site", text: "Share your location, current setup and what you want to improve." },
        { title: "Review the requirements", text: "Discuss coverage or door access, equipment compatibility and the needs of your building." },
        { title: "Get a site-specific recommendation", text: "Review a proposed system and quote before deciding how to proceed." },
      ].map((step, index) => <li key={step.title} className="flex items-start gap-4"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-brand-glow/40 bg-brand/10 font-display font-bold text-brand-glow">{index + 1}</span><div><h3 className="font-semibold">{step.title}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.text}</p></div></li>)}</ol>
    </div></section>
    <section data-track-area="faq" className="mx-auto max-w-3xl px-4 py-14 md:py-20"><h2 className="font-display text-3xl font-bold">Before you get started</h2><div className="mt-7 space-y-3">{page.questions.map(item => <details key={item.q} className="rounded-xl border border-border bg-surface"><summary className="cursor-pointer px-5 py-4 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-brand-glow">{item.q}</summary><p className="px-5 pb-5 text-sm leading-relaxed text-muted-foreground">{item.a}</p></details>)}</div></section>
    <section data-track-area="closing" className="border-y border-border bg-ink px-4 py-14 text-center md:py-20"><div className="mx-auto max-w-2xl"><h2 className="font-display text-3xl font-bold sm:text-4xl">{page.finalHeading}</h2><p className="mt-5 leading-relaxed text-muted-foreground">{page.finalText}</p><div className="mt-7 flex flex-wrap justify-center gap-3"><a href="#enquiry" className="inline-flex items-center gap-2 rounded-lg bg-brand px-5 py-3.5 text-sm font-semibold text-brand-foreground">Request a Site Assessment<ArrowRight className="h-4 w-4" aria-hidden="true" /></a><a href="tel:+18888691679" className="inline-flex items-center gap-2 rounded-lg border border-border px-5 py-3.5 text-sm font-semibold"><Phone className="h-4 w-4" aria-hidden="true" />(888) 869-1679</a></div></div></section>
    <footer className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-7 text-xs text-muted-foreground md:px-8"><p>Fortega Inc. · Security. Innovation. Strength.</p><div className="flex gap-5"><Link to="/privacy" className="underline underline-offset-4">Privacy policy</Link><Link to="/terms" className="underline underline-offset-4">Terms</Link></div></footer>
  </>;
}