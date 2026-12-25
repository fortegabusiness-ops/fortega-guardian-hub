import { createFileRoute } from "@tanstack/react-router";
import { createHash, timingSafeEqual } from "crypto";
import { googleLeadDetails, googleLeadIsContactable, googleLeadPayloadSchema } from "@/lib/google-lead-form";

const RECIPIENT = "info@fortega.ca";

function keyMatches(given: string, expected: string): boolean {
  const a = createHash("sha256").update(given).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

// Receives quote requests from the lead form shown inside Google Search ads and
// emails them to the owner. Google proves itself with the shared key in the body;
// the response never contains the visitor's details.
export const Route = createFileRoute("/api/public/google-lead-form")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const expectedKey = process.env["GOOGLE_ADS_LEAD_KEY"];
        if (!expectedKey) {
          console.error("[google-lead-form] key is not configured");
          return Response.json({ error: "unavailable" }, { status: 503 });
        }

        let raw: unknown;
        try {
          raw = await request.json();
        } catch {
          return Response.json({ error: "invalid" }, { status: 400 });
        }
        const parsed = googleLeadPayloadSchema.safeParse(raw);
        if (!parsed.success) return Response.json({ error: "invalid" }, { status: 400 });
        if (!keyMatches(parsed.data.google_key, expectedKey)) {
          return Response.json({ error: "unauthorized" }, { status: 401 });
        }

        const lead = googleLeadDetails(parsed.data);
        if (!googleLeadIsContactable(lead)) return Response.json({ error: "invalid" }, { status: 400 });

        const messageId = `google-lead-${lead.leadId}`.slice(0, 200);
        let status: "sent" | "suppressed" | "failed" = "failed";
        let errorMessage: string | undefined;
        try {
          const { sendTemplateEmail } = await import("@/lib/email-templates/send-email");
          const result = await sendTemplateEmail("google-lead-notification", RECIPIENT, {
            templateData: { name: lead.name, email: lead.email, phone: lead.phone, city: lead.city, isTest: lead.isTest, campaignName: lead.campaignName, adGroupName: lead.adGroupName, campaignId: lead.campaignId, adGroupId: lead.adGroupId },
            idempotencyKey: messageId,
            ...(lead.email ? { replyTo: lead.email } : {}),
          });
          status = result.sent ? "sent" : "suppressed";
        } catch (error) {
          errorMessage = (error instanceof Error ? error.message : String(error)).slice(0, 1000);
          console.error("[google-lead-form] email failed", { messageId, message: errorMessage });
        }

        try {
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { error: logError } = await supabaseAdmin.from("email_send_log").insert({
            message_id: messageId,
            template_name: "google-lead-form",
            recipient_email: RECIPIENT,
            status,
            ...(errorMessage ? { error_message: errorMessage } : {}),
          });
          if (logError) console.error("[google-lead-form] log failed", { code: logError.code });
        } catch {
          console.error("[google-lead-form] log failed");
        }

        // A non-200 answer tells Google the delivery failed; the lead stays in Google Ads either way.
        if (status !== "sent") return Response.json({ error: "delivery_failed" }, { status: 502 });
        return Response.json({});
      },
    },
  },
});
