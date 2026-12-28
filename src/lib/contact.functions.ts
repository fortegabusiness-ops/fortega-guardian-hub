import { createServerFn } from "@tanstack/react-start";
import { contactRequestSchema } from "./contact-schema";

export const submitContact = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => contactRequestSchema.parse(data))
  .handler(async ({ data }) => {
    let messageId: string | undefined;
    let notificationAccepted = false;
    const RECIPIENT = "info@fortega.ca";

    try {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { sendTemplateEmail } = await import("@/lib/email-templates/send-email");
      messageId = `contact-${crypto.randomUUID()}`;
      const result = await sendTemplateEmail("contact-notification", RECIPIENT, {
        templateData: {
          name: data.name,
          email: data.email,
          phone: data.phone,
          service: data.service,
          message: data.message,
        },
        idempotencyKey: messageId,
        ...(data.email ? { replyTo: data.email } : {}),
      });

      const { error: logError } = await supabaseAdmin.from("email_send_log").insert({
        message_id: messageId,
        template_name: "contact-form",
        recipient_email: RECIPIENT,
        status: result.sent ? "sent" : "suppressed",
      });
      if (logError) console.error("Failed to record contact email log", { code: logError.code, message: logError.message });
      notificationAccepted = result.sent;
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      console.error("Contact submission failed", { messageId, message: errorMsg });
      try {
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { error: logError } = await supabaseAdmin.from("email_send_log").insert({
          message_id: messageId,
          template_name: "contact-form",
          recipient_email: RECIPIENT,
          status: "failed",
          error_message: errorMsg.slice(0, 1000),
        });
        if (logError) console.error("Failed to record contact email log", { code: logError.code, message: logError.message });
      } catch {
        console.error("Failed to record contact email failure");
      }
      throw new Error("Unable to send your request. Please try again or call 1-888-869-1679.");
    }

    if (!notificationAccepted) {
      throw new Error("Unable to send your request. Please try again or call 1-888-869-1679.");
    }
    return { ok: true };
  });
