import { useEffect, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, CheckCircle2, Phone } from "lucide-react";
import { submitContact } from "@/lib/contact.functions";
import { trackCommercialLeadConversion } from "@/lib/analytics";
import { trackAdEvent } from "@/lib/ad-tracking";
import { virtualGuardingContactData, virtualGuardingEnquirySchema } from "@/lib/virtual-guarding";

export function VirtualGuardingForm() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [ready, setReady] = useState(false);
  useEffect(() => { setReady(true); }, []);
  const started = useRef(false);
  const submit = useServerFn(submitContact);
  const mutation = useMutation({
    mutationFn: submit,
    onSuccess: () => {
      window.gtag?.("event", "generate_lead", { lead_source: "virtual_guarding_landing_page" });
      trackCommercialLeadConversion();
      window.__lovableEvents?.track?.("project.ad_lead_submitted", { page: "virtual_guarding" });
    },
    onError: () => {
      trackAdEvent("virtual_guarding", "ad_form_send_error");
      window.__lovableEvents?.track?.("project.ad_form_send_failed", { page: "virtual_guarding" });
    },
  });

  function onFormFocus() {
    if (started.current) return;
    started.current = true;
    trackAdEvent("virtual_guarding", "ad_form_start");
    window.__lovableEvents?.track?.("project.ad_form_started", { page: "virtual_guarding" });
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    trackAdEvent("virtual_guarding", "ad_form_submit_attempt");
    const result = virtualGuardingEnquirySchema.safeParse(Object.fromEntries(new FormData(event.currentTarget).entries()));
    if (!result.success) {
      const next: Record<string, string> = {};
      for (const issue of result.error.issues) next[String(issue.path[0])] = issue.message;
      setErrors(next);
      const fields = Object.keys(next).sort().join(",");
      trackAdEvent("virtual_guarding", "ad_form_validation_error", { fields });
      window.__lovableEvents?.track?.("project.ad_form_validation_failed", { page: "virtual_guarding", fields });
      return;
    }
    setErrors({});
    mutation.mutate({ data: virtualGuardingContactData(result.data) });
  }

  const inputClass = "mt-2 w-full rounded-lg border border-input bg-background px-3.5 py-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-brand-glow";
  return (
    <div id="contact-us" data-track-area="form" className="scroll-mt-28 rounded-2xl border border-brand-glow/40 bg-surface p-6 shadow-xl sm:p-8">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-glow">Let’s talk about your property</p>
      <h2 className="mt-3 font-display text-2xl font-bold">Get your guarding quote</h2>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">Tell us what you need protected. We’ll help you compare remote guarding, on-site guards or a combined approach.</p>
      {mutation.isSuccess ? (
        <div role="status" className="mt-6 rounded-lg border border-brand-glow/40 bg-brand/10 p-5">
          <CheckCircle2 className="h-7 w-7 text-brand-glow" aria-hidden="true" />
          <h3 className="mt-3 font-semibold">Thank you. Your request has been received.</h3>
          <p className="mt-2 text-sm text-muted-foreground">A Fortega specialist will contact you about your property and guarding options.</p>
        </div>
      ) : (
        <form aria-label="Virtual guarding enquiry" onSubmit={onSubmit} onFocus={onFormFocus} noValidate className="mt-6 grid gap-4 sm:grid-cols-2">
          {[
            { name: "name", label: "Full name", type: "text", max: 100, autocomplete: "name" },
            { name: "phone", label: "Phone", type: "tel", max: 30, autocomplete: "tel" },
            { name: "email", label: "Email", type: "email", max: 255, autocomplete: "email" },
            { name: "location", label: "City and province", type: "text", max: 120, autocomplete: "off" },
            { name: "property", label: "Property type", type: "text", max: 120, autocomplete: "off" },
          ].map((field) => (
            <div key={field.name} className={field.name === "property" ? "sm:col-span-2" : ""}>
              <label htmlFor={`guarding-${field.name}`} className="text-sm font-medium">{field.label}</label>
              <input id={`guarding-${field.name}`} name={field.name} type={field.type} autoComplete={field.autocomplete} maxLength={field.max} required className={inputClass} aria-invalid={Boolean(errors[field.name])} aria-describedby={errors[field.name] ? `guarding-${field.name}-error` : undefined} />
              {errors[field.name] && <p id={`guarding-${field.name}-error`} role="alert" className="mt-1 text-xs text-destructive">{errors[field.name]}</p>}
            </div>
          ))}
          <div className="sm:col-span-2">
            <label htmlFor="guarding-notes" className="text-sm font-medium">What would you like protected? <span className="text-muted-foreground">(optional)</span></label>
            <textarea id="guarding-notes" name="notes" rows={3} maxLength={800} className={inputClass} placeholder="Your concerns, current cameras, areas to cover or preferred hours…" aria-invalid={Boolean(errors["notes"])} aria-describedby={errors["notes"] ? "guarding-notes-error" : undefined} />
            {errors["notes"] && <p id="guarding-notes-error" role="alert" className="mt-1 text-xs text-destructive">{errors["notes"]}</p>}
          </div>
          <button disabled={!ready || mutation.isPending} type="submit" className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand px-5 py-3.5 text-sm font-semibold text-brand-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-glow disabled:opacity-60 sm:col-span-2">
            {mutation.isPending ? "Sending your request…" : "Contact Us for a Custom Quote"}<ArrowRight aria-hidden="true" className="h-4 w-4" />
          </button>
          {mutation.isError && <p role="alert" className="text-sm text-destructive sm:col-span-2">Unable to send your request. Please try again or call 1-888-869-1679.</p>}
        </form>
      )}
      <div className="mt-6 border-t border-border pt-5 text-sm">
        <span className="text-muted-foreground">Prefer to speak with us?</span>
        <a href="tel:+18888691679" className="mt-2 flex w-fit items-center gap-2 font-semibold"><Phone className="h-4 w-4 text-brand-glow" aria-hidden="true" />(888) 869-1679</a>
      </div>
    </div>
  );
}