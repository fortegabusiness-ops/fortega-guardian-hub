import { Link } from "@tanstack/react-router";
import { Mail, Phone, MapPin } from "lucide-react";
import logo from "@/assets/fortega-logo-white.webp.asset.json";
import { SERVICES } from "@/lib/seo/services";
import { PROVINCES } from "@/lib/seo/provinces";

export function SiteFooter() {
  return (
    <footer className="relative border-t border-border bg-ink">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-glow to-transparent opacity-60" />
      <div className="mx-auto max-w-7xl px-4 py-16 md:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="flex items-center">
              <img src={logo.url} alt="Fortega" width={1920} height={348} loading="lazy" className="h-10 w-auto" />
            </div>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted-foreground">
              A trusted, technology-driven security partner delivering integrated electronic
              security, monitoring, automation and cyber security across Canada.
            </p>
          </div>

          <div className="lg:col-span-2">
            <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-foreground">Company</h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                ["Home", "/"],
                ["About Us", "/about"],
                ["Services", "/services"],
                ["Industries", "/industries"],
                ["Resources", "/resources"],
                ["Sécurité au Québec (FR)", "/fr/securite"],
                ["Contact", "/contact"],
              ].map(([l, t]) => (
                <li key={t}>
                  <Link to={t} className="text-muted-foreground transition-colors hover:text-foreground">
                    {l}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-foreground">Services</h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              {SERVICES.map((s) => (
                <li key={s.slug}>
                  <Link
                    to="/services/$service"
                    params={{ service: s.slug }}
                    className="text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {s.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-foreground">Contact</h4>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              <li className="flex gap-3"><MapPin className="mt-0.5 h-4 w-4 text-brand-glow" /><span>3080 Yonge Street, Suite 6060<br />Toronto, ON M4N 3N1</span></li>
              <li className="flex gap-3"><Phone className="mt-0.5 h-4 w-4 text-brand-glow" /> (888) 869-1679</li>
              <li className="flex gap-3"><Mail className="mt-0.5 h-4 w-4 text-brand-glow" /><span>info@fortega.ca</span></li>
            </ul>
            <Link
              to="/contact"
              className="mt-6 inline-flex items-center justify-center rounded-md bg-gradient-to-r from-brand to-brand-glow px-4 py-2.5 text-sm font-semibold text-brand-foreground"
            >
              Request Consultation
            </Link>
          </div>
        </div>

        <div className="mt-12 border-t border-border pt-8">
          <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-foreground">
            Service areas
          </h4>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {PROVINCES.map((p) => (
              <Link
                key={p.slug}
                to="/locations/province/$province"
                params={{ province: p.slug }}
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                {p.name}
              </Link>
            ))}
            <Link to="/locations" className="font-medium text-brand-glow">
              All locations
            </Link>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-border pt-6 text-xs text-muted-foreground md:flex-row md:items-center">
          <p>© {new Date().getFullYear()} Fortega Inc. All rights reserved.</p>
          <div className="flex gap-6">
            <Link to="/privacy" className="hover:text-foreground">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-foreground">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}