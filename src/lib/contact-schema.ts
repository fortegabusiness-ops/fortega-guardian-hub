import { z } from "zod";

/**
 * What the enquiry email accepts from every form on the site. Email and phone
 * may each be blank, but never both: a lead must always be reachable.
 */
export const contactRequestSchema = z
  .object({
    name: z.string().trim().min(1).max(100),
    email: z.union([z.literal(""), z.string().trim().email().max(255)]),
    phone: z.union([z.literal(""), z.string().trim().min(7).max(30)]),
    service: z.string().min(1).max(120),
    message: z.string().trim().min(10).max(1500),
  })
  .refine((data) => Boolean(data.email || data.phone), {
    message: "A phone number or an email address is required.",
    path: ["contact"],
  });

export type ContactRequest = z.infer<typeof contactRequestSchema>;
