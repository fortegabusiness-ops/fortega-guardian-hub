import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Camera, CheckCircle2, ClipboardList, Clock, Eye, Headphones, Phone, ShieldCheck, Siren, Volume2 } from "lucide-react";
import { VirtualGuardingForm } from "@/components/VirtualGuardingForm";
import { breadcrumbSchema, jsonLd, SITE_URL, socialMeta } from "@/lib/seo/schema";

const title = "Looking for Security Guards? Live Virtual Guarding | Fortega";
const description = "Considering security guards? Compare live virtual guarding for your property, with video verification, voice intervention, incident reports and planned response.";

export const Route = createFileRoute("/virtual-guarding")({
  head: () => ({
    meta: [{ title }, { name: "description", content: description }, ...socialMeta({ title, description, url: `${SITE_URL}/virtual-guarding` })],
    links: [{ rel: "canonical", href: `${SITE_URL}/virtual-guarding` }],
    scripts: [jsonLd(breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Virtual Guarding", path: "/virtual-guarding" }])), jsonLd({
      "@context": "https://schema.org", "@type": "Service", name: "Live Virtual Guarding", url: `${SITE_URL}/virtual-guarding`, description,
      provider: { "@id": `${SITE_URL}/#organization` },
    })],
  }),
  component: VirtualGuardingPage,
});

const responseSteps = [
  { icon: Camera, title: "Detect activity", text: "Camera alerts and virtual patrols bring activity in your monitored areas to an operator’s attention." },
  { icon: Eye, title: "Verify what’s happening", text: "A live operator reviews the video and assesses the situation against your site’s instructions." },
  { icon: Siren, title: "Take the appropriate action", text: "Depending on the incident, response can include voice talk-down, police contact, mobile guard dispatch or notifying your team." },
  { icon: ClipboardList, title: "Document the incident", text: "Incident reporting records what happened and the actions taken so you have information to review and follow up." },
];

const comparisons = [
  { need: "How your property is watched", physical: "A guard observes and patrols areas in person.", virtual: "Operators review camera views and alerts across your agreed monitored areas." },
  { need: "Deterrence and intervention", physical: "A visible presence and in-person intervention where appropriate.", virtual: "Live voice warnings through speakers, with escalation under your response plan." },
  { need: "Physical duties", physical: "Can perform on-site duties such as entry checks, escorts and hands-on assistance.", virtual: "Can support remote observation and verification; physical duties still need someone on site." },
  { need: "Incident response", physical: "Responds on site and contacts additional help when needed.", virtual: "Can contact police, arrange mobile guard dispatch and notify designated contacts as agreed." },
  { need: "Reporting", physical: "Reports based on observations and agreed reporting procedures.", virtual: "Incident reports supported by available video and operator actions." },
  { need: "What affects cost", physical: "Staffing hours, guard duties, number of posts and site requirements.", virtual: "Monitoring hours, camera coverage, equipment and response arrangements." },
];

const quickComparisons = [
  { icon: ShieldCheck, title: "Cost", physical: "Pay for staffing hours and the guard posts your site needs.", virtual: "Explore up to 80% savings* with a site-specific guarding comparison." },
  { icon: Eye, title: "Coverage", physical: "An on-site guard moves between patrol points.", virtual: "Bring multiple camera views together across your agreed monitored areas." },
  { icon: Clock, title: "Staffing & hours", physical: "Plan shifts, breaks and cover for absences.", virtual: "Set monitoring hours around your needs, with 24/7 options." },
  { icon: ClipboardList, title: "Incident evidence", physical: "Records reflect the guard’s observations and reporting procedures.", virtual: "Review incident reports supported by available video and operator actions." },
];

function VirtualGuardingPage() {
  return <>
    <section className="relative overflow-hidden border-b border-border bg-ink">
      <div className="pointer-events-none absolute inset-y-0 right-0 w-1/2 bg-linear-to-l from-brand/15 to-transparent" />
      <div className="relative mx-auto grid max-w-7xl items-start gap-12 px-4 py-14 md:px-8 md:py-20 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-7 lg:py-4">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-glow">A smarter alternative to traditional guards</p>
          <h1 className="mt-5 font-display text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">Looking for security guards?<span className="mt-3 block text-brand-glow">Think live virtual guarding.</span></h1>
          <div className="mt-6 max-w-xl rounded-xl border border-brand-glow/40 bg-brand/10 p-5">
            <h2 className="font-display text-2xl font-bold text-brand-glow sm:text-3xl">Up to 80% savings vs. on-site security guards<a href="#savings-note" aria-label="Read savings conditions" className="ml-1 inline-block align-super text-sm underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-brand-glow">*</a></h2>
          </div>
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-muted-foreground">You want your property protected, not just another recording to review after an incident. Put live operators behind your cameras, with a plan to act when it matters.</p>
          <p className="mt-4 max-w-xl leading-relaxed text-muted-foreground">24/7 monitoring options, voice intervention, incident reporting and appropriate escalation to police or mobile guards. Built around your property, your concerns and your response plan.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#contact-us" className="inline-flex items-center gap-2 rounded-lg bg-brand px-6 py-3.5 text-sm font-semibold text-brand-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-glow">Contact Us <ArrowRight className="h-4 w-4" aria-hidden="true" /></a>
            <a href="tel:+18888691679" className="inline-flex items-center gap-2 rounded-lg border border-border px-5 py-3.5 text-sm font-semibold"><Phone className="h-4 w-4" aria-hidden="true" /> (888) 869-1679</a>
          </div>
          <div className="mt-10 grid grid-cols-3 gap-3 border-t border-border pt-6">
            {[{ icon: Headphones, text: "Live operators" }, { icon: ShieldCheck, text: "Planned response" }, { icon: ClipboardList, text: "Incident reporting" }].map(({ icon: Icon, text }) => <div key={text}><Icon className="h-5 w-5 text-brand-glow" aria-hidden="true" /><p className="mt-3 text-xs font-medium sm:text-sm">{text}</p></div>)}
          </div>
        </div>
        <div className="min-w-0 lg:col-span-5"><VirtualGuardingForm /></div>
      </div>
    </section>

    <section className="mx-auto max-w-7xl px-4 py-16 md:px-8 md:py-24">
      <div className="grid gap-8 md:grid-cols-2 md:gap-16">
        <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-glow">Protection, not passive watching</p><h2 className="mt-4 font-display text-3xl font-bold tracking-tight md:text-4xl">The goal isn’t to hire a guard.<br />It’s to protect what matters.</h2></div>
        <div className="space-y-4 leading-relaxed text-muted-foreground"><p>Whether it’s trespassing, theft, vandalism or activity you need verified, the right solution starts with understanding your property and what you need someone to do.</p><p>Virtual guarding adds human judgement to camera monitoring. It can be an alternative to selected guard duties, or work alongside on-site security when physical presence is essential.</p></div>
      </div>
      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {[{ icon: Eye, title: "See beyond the perimeter", text: "Plan monitoring across entrances, outdoor spaces and internal areas where cameras and site requirements allow." }, { icon: Volume2, title: "More than audio talk-down", text: "Combine voice intervention with incident reporting, contact notifications and the appropriate escalation." }, { icon: ShieldCheck, title: "Choose the right level of support", text: "Compare remote monitoring, on-site guards or a combined approach around your actual needs." }].map(({ icon: Icon, title: heading, text }) => <div key={heading} className="rounded-xl border border-border bg-surface p-6"><Icon className="h-6 w-6 text-brand-glow" aria-hidden="true" /><h3 className="mt-5 font-display text-lg font-semibold">{heading}</h3><p className="mt-3 text-sm leading-relaxed text-muted-foreground">{text}</p></div>)}
      </div>
    </section>

    <section className="border-t border-border bg-surface/40 py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-glow">Rethink the guard post</p>
        <h2 className="mt-4 max-w-3xl font-display text-3xl font-bold tracking-tight md:text-4xl">One guard can’t be everywhere.<br />Your security plan can look further.</h2>
        <p className="mt-4 max-w-3xl leading-relaxed text-muted-foreground">Physical presence matters for some duties. For watching activity across a property, live virtual guarding offers a different way to see, intervene and escalate.</p>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {[
            { icon: Eye, title: "More views. Less reliance on a patrol route.", text: "A guard’s view changes as they move. Operators can review multiple camera views across entrances, grounds and internal areas, where your setup allows." },
            { icon: Volume2, title: "Speak up, not just record.", text: "With suitable speakers, operators can issue live voice warnings when activity is verified. It’s an opportunity to intervene, not a guarantee that an intruder will stop." },
            { icon: Siren, title: "Verify first. Respond appropriately.", text: "Video helps operators assess what’s happening and follow your response plan: talk-down, police contact, mobile guard dispatch and incident reporting. Verification does not guarantee priority attendance." },
          ].map(({ icon: Icon, title: heading, text }) => <div key={heading} className="rounded-xl border border-border bg-surface p-6"><Icon className="h-7 w-7 text-brand-glow" aria-hidden="true" /><h3 className="mt-5 font-display text-xl font-semibold">{heading}</h3><p className="mt-3 text-sm leading-relaxed text-muted-foreground">{text}</p></div>)}
        </div>
      </div>
    </section>

    <section className="border-y border-border bg-ink py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-glow">Make an informed choice</p>
        <h2 className="mt-4 font-display text-3xl font-bold tracking-tight md:text-4xl">On-site guards or virtual guarding?</h2>
        <p className="mt-4 max-w-3xl leading-relaxed text-muted-foreground">Different tools for different duties. Here’s what to compare before deciding which approach fits your property.</p>
        <h3 className="mt-9 font-display text-xl font-semibold">At a glance</h3>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {quickComparisons.map(({ icon: Icon, title: heading, physical, virtual }) => <div key={heading} className="overflow-hidden rounded-xl border border-border bg-surface"><div className="flex items-center gap-3 p-5"><Icon className="h-5 w-5 shrink-0 text-brand-glow" aria-hidden="true" /><h4 className="font-display text-lg font-semibold">{heading}</h4></div><div className="px-5 pb-5"><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">On-site guards</p><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{physical}</p></div><div className="border-t border-border bg-brand/10 p-5"><p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-brand-glow"><CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />Virtual guarding</p><p className="mt-2 text-sm leading-relaxed">{virtual}</p></div></div>)}
        </div>
        <div className="mt-9 overflow-hidden rounded-xl border border-border">
          <div className="hidden grid-cols-[0.7fr_1fr_1fr] bg-surface md:grid"><div className="p-5 font-semibold">What you need</div><div className="border-l border-border p-5 font-semibold">On-site security guards</div><div className="border-l border-border bg-brand/15 p-5 font-semibold">Fortega live virtual guarding</div></div>
          {comparisons.map((row) => <div key={row.need} className="grid border-t border-border first:border-t-0 md:grid-cols-[0.7fr_1fr_1fr]"><h3 className="bg-surface/40 p-5 text-sm font-semibold">{row.need}</h3><div className="p-5 text-sm leading-relaxed text-muted-foreground md:border-l md:border-border"><span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-foreground md:hidden">On-site guards</span>{row.physical}</div><div className="bg-brand/10 p-5 text-sm leading-relaxed md:border-l md:border-border"><span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-brand-glow md:hidden">Virtual guarding</span>{row.virtual}</div></div>)}
        </div>
        <p className="mt-5 text-sm leading-relaxed text-muted-foreground">Coverage depends on camera placement, connectivity and site conditions. Remote guarding does not replace every physical guard duty. Police attendance and mobile response depend on the incident, local availability and agreed arrangements.</p>
      </div>
    </section>

    <section className="mx-auto max-w-7xl px-4 py-16 md:px-8 md:py-24">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-glow">From activity to action</p>
      <h2 className="mt-4 font-display text-3xl font-bold tracking-tight md:text-4xl">A response plan. Not just a camera feed.</h2>
      <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">We plan the monitored areas, operating hours and response instructions around your site. Here’s how an incident can be handled.</p>
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{responseSteps.map(({ icon: Icon, title: heading, text }, index) => <div key={heading} className="border-t-2 border-brand-glow/50 pt-6"><div className="flex items-center justify-between"><span className="font-display text-3xl font-bold text-brand-glow">0{index + 1}</span><Icon className="h-6 w-6 text-muted-foreground" aria-hidden="true" /></div><h3 className="mt-6 font-display text-xl font-semibold">{heading}</h3><p className="mt-3 text-sm leading-relaxed text-muted-foreground">{text}</p></div>)}</div>
    </section>

    <section className="border-t border-border bg-surface/40 py-16 md:py-24">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 md:px-8 lg:grid-cols-2 lg:gap-16">
        <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-glow">Your property. Your priorities.</p><h2 className="mt-4 font-display text-3xl font-bold tracking-tight md:text-4xl">Security isn’t limited to an industry.</h2><p className="mt-5 leading-relaxed text-muted-foreground">A home, a business, a shared building or a large site. Whatever you need protected, tell us about it. We’ll review whether virtual guarding fits your property rather than make you fit a predefined category.</p></div>
        <div className="space-y-5">{[{ title: "Plan for the whole property", text: "Discuss all areas that matter to you, not only gates or fence lines. We’ll identify camera coverage, gaps and privacy considerations." }, { title: "Start with your existing setup", text: "Tell us about your cameras, speakers, connectivity and current security arrangements so we can assess what’s needed." }, { title: "Match the response to the situation", text: "Define when to issue voice warnings, contact your team, request police assistance or arrange mobile guard dispatch." }].map((item) => <div key={item.title} className="border-l-2 border-brand-glow/50 pl-5"><h3 className="font-semibold">{item.title}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.text}</p></div>)}</div>
      </div>
    </section>

    <section className="mx-auto max-w-7xl px-4 py-12 md:px-8 md:py-16">
      <div className="grid gap-6 rounded-2xl border border-brand-glow/40 bg-brand/10 p-6 sm:p-8 md:grid-cols-[auto_minmax(0,1fr)]">
        <Camera className="h-10 w-10 text-brand-glow" aria-hidden="true" />
        <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-glow">Start with what you have</p><h2 className="mt-3 font-display text-2xl font-bold md:text-3xl">Existing cameras? Let’s see what they can do.</h2><p className="mt-4 max-w-3xl leading-relaxed text-muted-foreground">You may not need to start from scratch. We’ll review your existing cameras, connectivity and speaker setup for compatibility, or plan a new installation around your property. Any upgrades depend on the equipment and coverage you need.</p><a href="#contact-us" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-brand-glow underline underline-offset-4">Discuss your camera setup <ArrowRight className="h-4 w-4" aria-hidden="true" /></a></div>
      </div>
    </section>

    <section className="bg-ink px-4 py-16 text-center md:py-20">
      <div className="mx-auto max-w-3xl"><h2 className="font-display text-3xl font-bold md:text-4xl">Before you hire guards, compare your options.</h2><p className="mt-5 leading-relaxed text-muted-foreground">Tell us what you need protected. Get a guarding recommendation and a custom quote built around your property.</p><div className="mt-8 flex flex-wrap justify-center gap-3"><a href="#contact-us" className="inline-flex items-center gap-2 rounded-lg bg-brand px-6 py-3.5 text-sm font-semibold text-brand-foreground">Contact Us <ArrowRight className="h-4 w-4" aria-hidden="true" /></a><a href="tel:+18888691679" className="inline-flex items-center gap-2 rounded-lg border border-border px-6 py-3.5 text-sm font-semibold"><Phone className="h-4 w-4" aria-hidden="true" />(888) 869-1679</a></div><Link to="/services/$service" params={{ service: "remote" }} className="mt-6 inline-block text-sm text-muted-foreground underline underline-offset-4">Explore our remote guarding service</Link></div>
    </section>
    <section aria-label="Savings conditions" className="border-t border-border bg-ink px-4 py-8 md:px-8">
      <p id="savings-note" className="mx-auto max-w-7xl scroll-mt-28 text-sm leading-relaxed text-muted-foreground">* Potential savings depend on your current guard costs, monitoring hours, equipment and response requirements. Actual savings vary by property and are not guaranteed. Contact us for a site-specific cost comparison.</p>
    </section>
  </>;
}