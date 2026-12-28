import { ArrowRight, CheckCircle2, Phone } from "lucide-react";
import { useAdEnquiryForm } from "@/hooks/use-ad-enquiry-form";
import { PROPERTY_TYPES, virtualGuardingContactData, virtualGuardingEnquirySchema } from "@/lib/virtual-guarding";

// 16px text: anything smaller makes iPhones zoom the page when a field is tapped.
const inputClass = "mt-2 w-full rounded-lg border border-input bg-background px-3.5 py-3 text-base text-foreground placeholder:text-sm placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-brand-glow aria-invalid:border-destructive";
const optional = <span className="font-normal text-muted-foreground">(optional)</span>;

const contactFields = [
  { name: "phone", label: "Phone", type: "tel", max: 30, autocomplete: "tel" },
  { name: "email", label: "Email", type: "email", max: 255, autocomplete: "email" },
];

export function VirtualGuardingForm() {
  const { errors, successRef, canSubmit, isPending, isSuccess, isError, formProps } = useAdEnquiryForm({
    page: "virtual_guarding",
    leadSource: "virtual_guarding_landing_page",
    schema: virtualGuardingEnquirySchema,
    toContact: virtualGuardingContactData,
  });

  function errorText(name: string) {
    return errors[name] && <p id={`guarding-${name}-error`} role="alert" className="mt-1.5 text-sm text-destructive">{errors[name]}</p>;
  }

  return (
    <div id="contact-us" data-track-area="form" className="scroll-mt-28 rounded-2xl border border-brand-glow/40 bg-surface p-6 shadow-xl sm:p-8">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-glow">Let’s talk about your property</p>
      <h2 className="mt-3 font-display text-2xl font-bold">Get your guarding quote</h2>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">Tell us what you need protected. We’ll help you compare remote guarding, on-site guards or a combined approach.</p>
      {isSuccess ? (
        <div ref={successRef} tabIndex={-1} role="status" className="mt-6 rounded-lg border border-brand-glow/40 bg-brand/10 p-5 outline-hidden">
          <CheckCircle2 className="h-7 w-7 text-brand-glow" aria-hidden="true" />
          <h3 className="mt-3 font-semibold">Thank you. Your request has been received.</h3>
          <p className="mt-2 text-sm text-muted-foreground">A Fortega specialist will contact you about your property and guarding options.</p>
        </div>
      ) : (
        <form aria-label="Virtual guarding enquiry" {...formProps} className="mt-6 grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="guarding-name" className="text-sm font-medium">Full name</label>
            <input id="guarding-name" name="name" type="text" autoComplete="name" maxLength={100} required className={inputClass} aria-invalid={Boolean(errors["name"])} aria-describedby={errors["name"] ? "guarding-name-error" : undefined} />
            {errorText("name")}
          </div>
          <div role="group" aria-labelledby="guarding-contact-hint" className="grid gap-x-4 gap-y-3 sm:col-span-2 sm:grid-cols-2">
            <p id="guarding-contact-hint" className="text-sm text-muted-foreground sm:col-span-2">Phone or email: just one is enough.</p>
            {contactFields.map((field) => {
              const describedBy = errors[field.name] ? `guarding-${field.name}-error` : errors["contact"] ? "guarding-contact-error" : undefined;
              return (
                <div key={field.name}>
                  <label htmlFor={`guarding-${field.name}`} className="text-sm font-medium">{field.label}</label>
                  <input id={`guarding-${field.name}`} name={field.name} type={field.type} autoComplete={field.autocomplete} maxLength={field.max} className={inputClass} aria-invalid={Boolean(describedBy)} aria-describedby={describedBy} />
                  {errorText(field.name)}
                </div>
              );
            })}
            {errors["contact"] && <div className="-mt-2 sm:col-span-2">{errorText("contact")}</div>}
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="guarding-location" className="text-sm font-medium">City and province {optional}</label>
            <input id="guarding-location" name="location" type="text" autoComplete="address-level2" maxLength={120} className={inputClass} aria-invalid={Boolean(errors["location"])} aria-describedby={errors["location"] ? "guarding-location-error" : undefined} />
            {errorText("location")}
          </div>
          <fieldset className="sm:col-span-2">
            <legend className="text-sm font-medium">Property type {optional}</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {PROPERTY_TYPES.map((type) => (
                <label key={type} className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 rounded-lg border border-input bg-background px-3 text-sm has-checked:border-brand-glow has-checked:bg-brand/20 has-focus-visible:outline-2 has-focus-visible:outline-brand-glow">
                  <input type="checkbox" name="property" value={type} className="h-4 w-4 shrink-0 accent-brand outline-hidden" />
                  {type}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="sm:col-span-2">
            <label htmlFor="guarding-notes" className="text-sm font-medium">What would you like protected? {optional}</label>
            <textarea id="guarding-notes" name="notes" rows={3} maxLength={800} className={inputClass} placeholder="Your concerns, current cameras, areas to cover or preferred hours…" aria-invalid={Boolean(errors["notes"])} aria-describedby={errors["notes"] ? "guarding-notes-error" : undefined} />
            {errorText("notes")}
          </div>
          <button disabled={!canSubmit} type="submit" className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand px-5 py-3.5 text-sm font-semibold text-brand-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-glow disabled:opacity-60 sm:col-span-2">
            {isPending ? "Sending your request…" : "Get My Free Quote"}<ArrowRight aria-hidden="true" className="h-4 w-4" />
          </button>
          {isError && <p role="alert" className="text-sm text-destructive sm:col-span-2">Unable to send your request. Please try again or call 1-888-869-1679.</p>}
          <p className="text-xs leading-relaxed text-muted-foreground sm:col-span-2">Your enquiry goes to Fortega about this service. Please do not include passwords or access codes.</p>
        </form>
      )}
      <div className="mt-6 border-t border-border pt-5 text-sm">
        <span className="text-muted-foreground">Prefer to speak with us?</span>
        <a href="tel:+18888691679" className="mt-2 flex w-fit items-center gap-2 font-semibold"><Phone className="h-4 w-4 text-brand-glow" aria-hidden="true" />(888) 869-1679</a>
      </div>
    </div>
  );
}
