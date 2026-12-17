import type { ReactNode } from "react";

export const portalInput = "mt-2 w-full rounded-lg border border-input bg-background px-3.5 py-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-brand-glow";
export const portalButton = "inline-flex items-center justify-center gap-2 rounded-md bg-gradient-to-r from-brand to-brand-glow px-5 py-2.5 text-sm font-semibold text-brand-foreground disabled:opacity-60";
export const portalGhostButton = "inline-flex items-center justify-center gap-2 rounded-md border border-border bg-surface/60 px-4 py-2 text-sm font-medium text-foreground hover:border-brand-glow/60 disabled:opacity-60";
export const PORTAL_HEAD = { meta: [{ title: "Fortega private portal" }, { name: "robots", content: "noindex, nofollow, noarchive" }] };

export function PortalCard({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-md px-4 py-20">
      <div className="rounded-2xl border border-border bg-surface p-6 shadow-xl sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-glow">Private portal</p>
        <h1 className="mt-3 font-display text-2xl font-bold text-foreground">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{intro}</p>
        {children}
      </div>
    </div>
  );
}
