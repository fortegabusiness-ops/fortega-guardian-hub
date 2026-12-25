import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { AD_PAGES, commercialAdContactData, commercialAdEnquirySchema } from "./ad-pages";

const enquiry = { name: "Site Owner", email: "owner@example.com", phone: "4165550100", location: "Toronto, ON", notes: "" };

describe("commercial ad enquiries", () => {
  test("requires valid contact details and a site location, but not optional project notes", () => {
    assert.equal(commercialAdEnquirySchema.safeParse(enquiry).success, true);
    for (const field of ["name", "email", "phone", "location"]) {
      assert.equal(commercialAdEnquirySchema.safeParse({ ...enquiry, [field]: "" }).success, false);
    }
    assert.equal(commercialAdEnquirySchema.safeParse({ ...enquiry, email: "invalid" }).success, false);
  });
  test("labels each enquiry with the correct service and ad page", () => {
    for (const service of ["cctv", "access"] as const) {
      const payload = commercialAdContactData(service, enquiry);
      assert.equal(payload.service, AD_PAGES[service].service);
      assert.ok(payload.message.includes(AD_PAGES[service].path));
      assert.ok(payload.message.includes(enquiry.location));
    }
  });
  test("maximum-length input fits the shared email submission limits", () => {
    const data = commercialAdEnquirySchema.parse({ ...enquiry, name: "n".repeat(100), phone: "1".repeat(30), location: "l".repeat(120), notes: "d".repeat(800) });
    for (const service of ["cctv", "access"] as const) {
      const payload = commercialAdContactData(service, data);
      assert.ok(payload.message.length <= 1500);
      assert.ok(payload.message.includes(data.notes));
    }
    assert.equal(commercialAdEnquirySchema.safeParse({ ...enquiry, notes: "d".repeat(801) }).success, false);
  });
});