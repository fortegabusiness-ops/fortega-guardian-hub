/// <reference types="bun" />
import { describe, expect, test } from "bun:test";
import { googleLeadDetails, googleLeadIsContactable, googleLeadPayloadSchema } from "./google-lead-form";

const payload = {
  lead_id: "abc123",
  google_key: "key",
  is_test: true,
  campaign_id: 24609646760,
  user_column_data: [
    { column_id: "FULL_NAME", column_name: "Full Name", string_value: " Jane Doe " },
    { column_id: "EMAIL", string_value: "jane@example.com" },
    { column_id: "PHONE_NUMBER", string_value: "+14165550100" },
    { column_id: "CITY", string_value: "Toronto" },
  ],
};

describe("Google lead form submissions", () => {
  test("reads the name, email, phone and city the visitor gave", () => {
    const details = googleLeadDetails(googleLeadPayloadSchema.parse(payload));
    expect(details).toEqual({
      leadId: "abc123",
      isTest: true,
      name: "Jane Doe",
      email: "jane@example.com",
      phone: "+14165550100",
      city: "Toronto",
      campaignId: "24609646760",
    });
    expect(googleLeadIsContactable(details)).toBe(true);
  });

  test("a submission with no email or phone is not treated as a lead", () => {
    const details = googleLeadDetails(
      googleLeadPayloadSchema.parse({ ...payload, is_test: false, user_column_data: [{ column_id: "FULL_NAME", string_value: "Jane" }] }),
    );
    expect(details.isTest).toBe(false);
    expect(googleLeadIsContactable(details)).toBe(false);
  });

  test("rejects a submission without a lead id or key", () => {
    expect(googleLeadPayloadSchema.safeParse({ user_column_data: [] }).success).toBe(false);
  });
});
