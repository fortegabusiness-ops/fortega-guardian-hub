import { useEffect, useRef, useState, type FormEvent } from "react";
import { useHydrated } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import type { z } from "zod";
import { submitContact } from "@/lib/contact.functions";
import type { ContactRequest } from "@/lib/contact-schema";
import { trackCommercialLeadConversion } from "@/lib/analytics";
import { trackAdEvent, type AdPageKey } from "@/lib/ad-tracking";

interface Options<T> {
  page: AdPageKey;
  leadSource: string;
  schema: z.ZodType<T, z.ZodTypeDef, unknown>;
  toContact: (data: T) => ContactRequest;
}

/** One value per field name; several ticked boxes become a comma-separated list. */
function formValues(form: HTMLFormElement): Record<string, string> {
  const data = new FormData(form);
  return Object.fromEntries(Array.from(new Set(data.keys()), (key) => [key, data.getAll(key).join(", ")]));
}

function reveal(element: HTMLElement) {
  element.focus({ preventScroll: true });
  element.scrollIntoView({ block: "center" });
}

/** Shared behaviour of the commercial ad page forms: checks, error focus, sending and outcome reporting. */
export function useAdEnquiryForm<T>({ page, leadSource, schema, toContact }: Options<T>) {
  const ready = useHydrated();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const started = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const fieldToReveal = useRef<string | null>(null);
  const submit = useServerFn(submitContact);
  const mutation = useMutation({
    mutationFn: submit,
    onSuccess: () => {
      window.gtag?.("event", "generate_lead", { lead_source: leadSource });
      trackCommercialLeadConversion();
      window.__lovableEvents?.track?.("project.ad_lead_submitted", { page });
    },
    onError: () => {
      trackAdEvent(page, "ad_form_send_error");
      window.__lovableEvents?.track?.("project.ad_form_send_failed", { page });
    },
  });

  // Runs once the message is on screen, so the visitor lands on the field and its explanation together.
  useEffect(() => {
    const name = fieldToReveal.current;
    fieldToReveal.current = null;
    const field = name ? formRef.current?.elements.namedItem(name) : null;
    if (field instanceof HTMLElement) reveal(field);
  }, [errors]);

  // The confirmation is much shorter than the form, so on a phone it would otherwise be off screen.
  useEffect(() => {
    if (mutation.isSuccess && successRef.current) reveal(successRef.current);
  }, [mutation.isSuccess]);

  function onFocus() {
    if (started.current) return;
    started.current = true;
    trackAdEvent(page, "ad_form_start");
    window.__lovableEvents?.track?.("project.ad_form_started", { page });
  }

  function onChange(event: FormEvent<HTMLFormElement>) {
    const field = event.target;
    if (!(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement)) return;
    const cleared = field.name === "phone" || field.name === "email" ? [field.name, "contact"] : [field.name];
    setErrors((current) =>
      cleared.some((key) => key in current)
        ? Object.fromEntries(Object.entries(current).filter(([key]) => !cleared.includes(key)))
        : current,
    );
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (mutation.isPending) return;
    trackAdEvent(page, "ad_form_submit_attempt");
    const result = schema.safeParse(formValues(event.currentTarget));
    if (!result.success) {
      const next: Record<string, string> = {};
      for (const issue of result.error.issues) next[String(issue.path[0])] ??= issue.message;
      const firstField = Array.from(event.currentTarget.elements)
        .map((element) => element.getAttribute("name") ?? "")
        .find((name) => name in next || (name === "phone" && "contact" in next));
      fieldToReveal.current = firstField ?? null;
      setErrors(next);
      const fields = Object.keys(next).sort().join(",");
      trackAdEvent(page, "ad_form_validation_error", { fields });
      window.__lovableEvents?.track?.("project.ad_form_validation_failed", { page, fields });
      return;
    }
    setErrors({});
    mutation.mutate({ data: toContact(result.data) });
  }

  return {
    errors,
    successRef,
    canSubmit: ready && !mutation.isPending,
    isPending: mutation.isPending,
    isSuccess: mutation.isSuccess,
    isError: mutation.isError,
    formProps: { ref: formRef, onSubmit, onFocus, onChange, noValidate: true },
  };
}
