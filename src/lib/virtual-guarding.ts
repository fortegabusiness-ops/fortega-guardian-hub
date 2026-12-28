import { z } from "zod";
import type { ContactRequest } from "./contact-schema";

/** Quick picks only: visitors can choose several, or none, and describe anything else in the notes. */
export const PROPERTY_TYPES = [
  "Construction site",
  "Warehouse / industrial",
  "Retail / office",
  "Condo / apartment",
  "Home",
  "Other",
] as const;

export const CONTACT_REQUIRED_MESSAGE = "Enter a phone number or an email address so we can reach you.";

function hasEnoughDigits(value: string): boolean {
  return value.replace(/\D/g, "").length >= 7;
}

export const virtualGuardingEnquirySchema = z
  .object({
    name: z.string().trim().min(1, "Enter your name.").max(100, "Use 100 characters or fewer."),
    phone: z.string().trim().max(30, "Use 30 characters or fewer.").refine((value) => !value || hasEnoughDigits(value), "Enter a complete phone number."),
    email: z.string().trim().max(255, "Use 255 characters or fewer.").refine((value) => !value || z.string().email().safeParse(value).success, "Enter a valid email address."),
    location: z.string().trim().max(120, "Use 120 characters or fewer."),
    property: z.string().trim().max(120).default(""),
    notes: z.string().trim().max(800, "Use 800 characters or fewer."),
  })
  .superRefine((data, context) => {
    if (!data.phone && !data.email) {
      context.addIssue({ code: z.ZodIssueCode.custom, path: ["contact"], message: CONTACT_REQUIRED_MESSAGE });
    }
  });

export function virtualGuardingContactData(data: z.infer<typeof virtualGuardingEnquirySchema>): ContactRequest {
  return {
    name: data.name,
    email: data.email,
    phone: data.phone,
    service: "Virtual Guarding / Guard Alternative",
    message: `Virtual guarding enquiry from /virtual-guarding.\nLocation: ${data.location || "Not provided"}\nProperty: ${data.property || "Not provided"}${data.notes ? `\nSecurity concerns: ${data.notes}` : ""}`,
  };
}
