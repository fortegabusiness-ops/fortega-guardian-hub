import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { contactRequestSchema } from "./contact-schema";
import { PROPERTY_TYPES, virtualGuardingContactData, virtualGuardingEnquirySchema } from "./virtual-guarding";

const enquiry = { name: "Test Owner", email: "owner@example.com", phone: "4165550100", location: "Toronto, Ontario", property: "A private residence", notes: "" };

describe("virtual guarding enquiries", () => {
  test("accepts arbitrary property types rather than a restricted industry list", () => {
    for (const property of ["A private residence", "Farm", "School campus", "Mixed use property"]) {
      assert.equal(virtualGuardingEnquirySchema.safeParse({ ...enquiry, property }).success, true);
    }
  });
  const failedFields = (input: Record<string, string>) => {
    const result = virtualGuardingEnquirySchema.safeParse(input);
    return result.success ? [] : result.error.issues.map((issue) => issue.path[0]).sort();
  };
  test("a name and either a phone number or an email is enough, and the enquiry email accepts it", () => {
    const blank = { name: "Test Owner", email: "", phone: "", location: "", notes: "" };
    for (const reach of [{ phone: "(416) 555-0100" }, { email: "owner@example.com" }]) {
      const contact = virtualGuardingContactData(virtualGuardingEnquirySchema.parse({ ...blank, ...reach }));
      assert.equal(contactRequestSchema.safeParse(contact).success, true);
      assert.ok(contact.message.includes("Location: Not provided") && contact.message.includes("Property: Not provided"));
    }
  });
  test("refuses an enquiry nobody could reply to, and reports a missing name at the same time", () => {
    assert.deepEqual(failedFields({ ...enquiry, email: "", phone: "" }), ["contact"]);
    assert.deepEqual(failedFields({ ...enquiry, name: "", email: " ", phone: "" }), ["contact", "name"]);
    const contact = { ...virtualGuardingContactData(virtualGuardingEnquirySchema.parse(enquiry)), email: "", phone: "" };
    assert.equal(contactRequestSchema.safeParse(contact).success, false);
  });
  test("a phone number or email that is entered must be usable", () => {
    assert.deepEqual(failedFields({ ...enquiry, email: "not-an-email" }), ["email"]);
    assert.deepEqual(failedFields({ ...enquiry, phone: "555-01" }), ["phone"]);
    assert.deepEqual(failedFields({ ...enquiry, phone: "call me please" }), ["phone"]);
  });
  test("choosing every property type still fits", () => {
    assert.deepEqual(failedFields({ ...enquiry, property: PROPERTY_TYPES.join(", ") }), []);
  });
  test("keeps complete enquiry details within the existing server limits", () => {
    const data = virtualGuardingEnquirySchema.parse({ ...enquiry, location: "x".repeat(120), property: "x".repeat(120), notes: "x".repeat(800) });
    const contact = virtualGuardingContactData(data);
    assert.equal(contact.service, "Virtual Guarding / Guard Alternative");
    assert.ok(contact.message.includes(data.location) && contact.message.includes(data.property) && contact.message.includes(data.notes));
    assert.equal(contactRequestSchema.safeParse(contact).success, true);
    assert.equal(virtualGuardingEnquirySchema.safeParse({ ...enquiry, notes: "x".repeat(801) }).success, false);
  });
});