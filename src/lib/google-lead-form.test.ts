/// <reference types="bun" />
import { describe, expect, test } from "bun:test";
import React from "react";
import { render } from "@react-email/render";
import { template } from "./email-templates/google-lead-notification";
import { googleLeadDetails, googleLeadIsContactable, googleLeadPayloadSchema } from "./google-lead-form";

const payload = {
  lead_id: "abc123",
  google_key: "key",
  is_test: true,
  campaign_id: 24609646760,
  adgroup_id: 202390765829,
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
      adGroupId: "202390765829",
      campaignName: "Commercial Security Systems",
      adGroupName: "Commercial CCTV",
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
  for (const [campaignId, adGroupId, campaignName, adGroupName] of [
    ["24609646760", "202390765829", "Commercial Security Systems", "Commercial CCTV"],
    ["24609646760", "202801064573", "Commercial Security Systems", "Virtual Guarding"],
    ["24609646760", "204352625484", "Commercial Security Systems", "Access Control"],
    ["24609646760", "203322836552", "Commercial Security Systems", "Remote Video Monitoring"],
    ["24523600269", "207432717532", "Alarm Package ($25/mo)", "Alarm Package"],
  ]) {
    test(`labels ${adGroupName} with its campaign`, () => {
      const details = googleLeadDetails(googleLeadPayloadSchema.parse({ ...payload, campaign_id: campaignId, adgroup_id: adGroupId }));
      expect(details.campaignName).toBe(campaignName!);
      expect(details.adGroupName).toBe(adGroupName!);
    });
  }
  test("missing or unrecognized source IDs are not attributed to an existing ad", () => {
    const missing = googleLeadDetails(googleLeadPayloadSchema.parse({ lead_id: "missing", google_key: "key", user_column_data: [] }));
    expect(missing.campaignName).toBe("Not provided by Google");
    expect(missing.adGroupName).toBe("Not provided by Google");
    const unknown = googleLeadDetails(googleLeadPayloadSchema.parse({ ...payload, campaign_id: "new", adgroup_id: "new-group" }));
    expect(unknown.campaignName).toBe("Unknown campaign (new)");
    expect(unknown.adGroupName).toBe("Unknown ad group (new-group)");
    const mismatch = googleLeadDetails(googleLeadPayloadSchema.parse({ ...payload, campaign_id: "24523600269" }));
    expect(mismatch.adGroupName).toBe("Unknown ad group (202390765829)");
  });
  test("notification includes the campaign and service, with service in the subject", async () => {
    const details = googleLeadDetails(googleLeadPayloadSchema.parse(payload));
    const html = await render(React.createElement(template.component, details));
    expect(html).toContain(details.campaignName);
    expect(html).toContain(details.adGroupName);
    expect(html).toContain(details.campaignId);
    expect(html).toContain(details.adGroupId);
    expect(template.subject(details)).toContain("Commercial CCTV");
    expect(template.subject(details)).toStartWith("TEST: ");
  });
});
