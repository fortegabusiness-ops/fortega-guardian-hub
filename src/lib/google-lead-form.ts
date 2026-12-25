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
  adGroupId: string;
  campaignName: string;
  adGroupName: string;
}

const clean = (value: string | undefined) => (value ?? "").trim().slice(0, 300);

/** Picks the visitor's answers out of Google's column list. */
export function googleLeadDetails(payload: GoogleLeadPayload): GoogleLeadDetails {
  const answer = (id: string) =>
    clean(payload.user_column_data.find((column) => column.column_id === id)?.string_value);
  const campaignId = payload.campaign_id === undefined ? "" : String(payload.campaign_id);
  const adGroupId = payload.adgroup_id === undefined ? "" : String(payload.adgroup_id);
  const campaigns: Record<string, string> = {
    "24609646760": "Commercial Security Systems",
    "24523600269": "Alarm Package ($25/mo)",
  };
  const adGroups: Record<string, { campaignId: string; name: string }> = {
    "202390765829": { campaignId: "24609646760", name: "Commercial CCTV" },
    "202801064573": { campaignId: "24609646760", name: "Virtual Guarding" },
    "204352625484": { campaignId: "24609646760", name: "Access Control" },
    "203322836552": { campaignId: "24609646760", name: "Remote Video Monitoring" },
    "207432717532": { campaignId: "24523600269", name: "Alarm Package" },
  };
  const adGroup = adGroups[adGroupId];
  return {
    leadId: payload.lead_id,
    isTest: payload.is_test === true,
    name: answer("FULL_NAME"),
    email: answer("EMAIL"),
    phone: answer("PHONE_NUMBER"),
    city: answer("CITY"),
    campaignId,
    adGroupId,
    campaignName: campaigns[campaignId] ?? (campaignId ? `Unknown campaign (${campaignId})` : "Not provided by Google"),
    adGroupName: adGroup?.campaignId === campaignId ? adGroup.name : (adGroupId ? `Unknown ad group (${adGroupId})` : "Not provided by Google"),
  };
}

/** A lead is only worth emailing when there is some way to reach the person. */
export function googleLeadIsContactable(details: GoogleLeadDetails): boolean {
  return details.email.length > 0 || details.phone.length > 0;
}
