import { z } from "zod";

// Google Ads lead form webhook payload (the form shown inside Google Search ads).
export const googleLeadPayloadSchema = z.object({
  lead_id: z.string().min(1).max(200),
  google_key: z.string().min(1).max(600),
  is_test: z.boolean().optional(),
  campaign_id: z.union([z.string(), z.number()]).optional(),
  adgroup_id: z.union([z.string(), z.number()]).optional(),
  user_column_data: z
    .array(
      z.object({
        column_id: z.string().max(100).optional(),
        column_name: z.string().max(200).optional(),
        string_value: z.string().max(2000).optional(),
      }),
    )
    .max(40),
});

export type GoogleLeadPayload = z.infer<typeof googleLeadPayloadSchema>;

export interface GoogleLeadDetails {
  leadId: string;
  isTest: boolean;
  name: string;
  email: string;
  phone: string;
  city: string;
  campaignId: string;
}

const clean = (value: string | undefined) => (value ?? "").trim().slice(0, 300);

/** Picks the visitor's answers out of Google's column list. */
export function googleLeadDetails(payload: GoogleLeadPayload): GoogleLeadDetails {
  const answer = (id: string) =>
    clean(payload.user_column_data.find((column) => column.column_id === id)?.string_value);
  return {
    leadId: payload.lead_id,
    isTest: payload.is_test === true,
    name: answer("FULL_NAME"),
    email: answer("EMAIL"),
    phone: answer("PHONE_NUMBER"),
    city: answer("CITY"),
    campaignId: payload.campaign_id === undefined ? "" : String(payload.campaign_id),
  };
}

/** A lead is only worth emailing when there is some way to reach the person. */
export function googleLeadIsContactable(details: GoogleLeadDetails): boolean {
  return details.email.length > 0 || details.phone.length > 0;
}
