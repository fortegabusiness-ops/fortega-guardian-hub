import { useRef, useState } from "react";
import { useHydrated } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, CheckCircle2, Phone } from "lucide-react";
import { submitContact } from "@/lib/contact.functions";
import { trackCommercialLeadConversion } from "@/lib/analytics";
import { trackAdEvent } from "@/lib/ad-tracking";
import { AD_PAGES, commercialAdContactData, commercialAdEnquirySchema, type CommercialAdService } from "@/lib/ad-pages";

export function CommercialAdForm({ service }: { service: CommercialAdService }) {
  const page = AD_PAGES[service];
  const adPage = service === "cctv" ? "commercial_cctv" : "commercial_access_control";
  const started = useRef(false);
  const ready = useHydrated();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const submit = useServerFn(submitContact);
  const mutation = useMutation({ mutationFn: submit, onSuccess: () => {
    window.gtag?.("event", "generate_lead", { lead_source: `${service}_ad_landing_page` });
    trackCommercialLeadConversion();
    window.__lovableEvents?.track?.("project.ad_lead_submitted", { page: adPage });
  }, onError: () => {
    trackAdEvent(adPage, "ad_form_send_error");
    window.__lovableEvents?.track?.("project.ad_form_send_failed", { page: adPage });
  } });

  function onFormFocus() {
    if (started.current) return;
    started.current = true;
    trackAdEvent(adPage, "ad_form_start");
    window.__lovableEvents?.track?.("project.ad_form_started", { page: adPage });
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    trackAdEvent(adPage, "ad_form_submit_attempt");
    const result = commercialAdEnquirySchema.safeParse(Object.fromEntries(new FormData(event.currentTarget).entries()));
    if (!result.success) {
      const next: Record<string, string> = {};
      for (const issue of result.error.issues) next[String(issue.path[0])] = issue.message;
      setErrors(next);
      const fields = Object.keys(next).sort().join(",");
      trackAdEvent(adPage, "ad_form_validation_error", { fields });
      window.__lovableEvents?.track?.("project.ad_form_validation_failed", { page: adPage, fields });
      return;
    }
    setErrors({});
    mutation.mutate({ data: commercialAdContactData(service, result.data) });
  }

  const inputClass = "mt-2 w-full rounded-lg border border-input bg-background px-3.5 py-3 text-base text-foreground focus-visible:outline-2 focus-visible:outline-brand-glow";
  return <div id="enquiry" data-track-area="form" className="scroll-mt-6 rounded-2xl border border-brand-glow/40 bg-surface p-6 shadow-xl sm:p-8">
    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-glow">Start with your site</p>
    <h2 className="mt-3 font-display text-2xl font-bold">{page.formTitle}</h2>
    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{page.formIntro}</p>
    {mutation.isSuccess ? <div role="status" className="mt-6 rounded-xl border border-brand-glow/40 bg-brand/10 p-5">
      <CheckCircle2 className="h-8 w-8 text-brand-glow" aria-hidden="true" />
      <h3 className="mt-4 font-semibold">Thank you. Your request has been sent.</h3>
      <p className="mt-2 text-sm text-muted-foreground">A Fortega specialist will contact you about your {service === "cctv" ? "camera" : "access control"} project.</p>
    </div> : <form aria-label={`${page.name} enquiry`} noValidate onSubmit={onSubmit} onFocus={onFormFocus} className="mt-6 grid gap-4 sm:grid-cols-2">
      {[
        { name: "name", label: "Full name", type: "text", max: 100, autocomplete: "name" },
        { name: "phone", label: "Phone", type: "tel", max: 30, autocomplete: "tel" },
        { name: "email", label: "Email", type: "email", max: 255, autocomplete: "email" },
        { name: "location", label: "City and province", type: "text", max: 120, autocomplete: "off" },
      ].map(field => <div key={field.name}>
        <label htmlFor={`ad-${service}-${field.name}`} className="text-sm font-medium">{field.label}</label>
        <input id={`ad-${service}-${field.name}`} name={field.name} type={field.type} autoComplete={field.autocomplete} maxLength={field.max} required className={inputClass} aria-invalid={Boolean(errors[field.name])} aria-describedby={errors[field.name] ? `ad-${field.name}-error` : undefined} />
        {errors[field.name] && <p id={`ad-${field.name}-error`} role="alert" className="mt-1 text-xs text-destructive">{errors[field.name]}</p>}
      </div>)}
      <div className="sm:col-span-2">
        <label htmlFor={`ad-${service}-notes`} className="text-sm font-medium">{page.detailLabel} <span className="text-muted-foreground">(optional)</span></label>
        <textarea id={`ad-${service}-notes`} name="notes" rows={3} maxLength={800} placeholder={page.detailPlaceholder} className={`${inputClass} placeholder:text-sm placeholder:text-muted-foreground`} aria-invalid={Boolean(errors["notes"])} aria-describedby={errors["notes"] ? "ad-notes-error" : undefined} />
        {errors["notes"] && <p id="ad-notes-error" role="alert" className="mt-1 text-xs text-destructive">{errors["notes"]}</p>}
      </div>
      <button type="submit" disabled={!ready || mutation.isPending} className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand px-4 py-3.5 text-sm font-semibold text-brand-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-glow disabled:opacity-60 sm:col-span-2">
        {mutation.isPending ? "Sending your request…" : "Request a Site Assessment"}<ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
      </button>
      {mutation.isError && <p role="alert" className="text-sm text-destructive sm:col-span-2">Unable to send your request. Please try again or call 1-888-869-1679.</p>}
      <p className="text-xs leading-relaxed text-muted-foreground sm:col-span-2">Your enquiry goes to Fortega about this service. Please do not include passwords or access codes.</p>
    </form>}
    <div className="mt-6 border-t border-border pt-5 text-sm"><p className="text-muted-foreground">Prefer to speak with us?</p><a href="tel:+18888691679" className="mt-2 inline-flex items-center gap-2 font-semibold"><Phone className="h-4 w-4 text-brand-glow" aria-hidden="true" />(888) 869-1679</a></div>
  </div>;
}