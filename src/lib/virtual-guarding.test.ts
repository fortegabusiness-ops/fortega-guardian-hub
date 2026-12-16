import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { virtualGuardingContactData, virtualGuardingEnquirySchema } from "./virtual-guarding";

const enquiry = { name: "Test Owner", email: "owner@example.com", phone: "4165550100", location: "Toronto, Ontario", property: "A private residence", notes: "" };

describe("virtual guarding enquiries", () => {
  test("accepts arbitrary property types rather than a restricted industry list", () => {
    for (const property of ["A private residence", "Farm", "School campus", "Mixed use property"]) {
      assert.equal(virtualGuardingEnquirySchema.safeParse({ ...enquiry, property }).success, true);
    }
  });
  test("requires valid contact and site information", () => {
    for (const field of ["name", "email", "phone", "location", "property"]) {
      assert.equal(virtualGuardingEnquirySchema.safeParse({ ...enquiry, [field]: "" }).success, false);
    }
    assert.equal(virtualGuardingEnquirySchema.safeParse({ ...enquiry, email: "not-an-email" }).success, false);
  });
  test("keeps complete enquiry details within the existing server limits", () => {
    const data = virtualGuardingEnquirySchema.parse({ ...enquiry, location: "x".repeat(120), property: "x".repeat(120), notes: "x".repeat(800) });
    const contact = virtualGuardingContactData(data);
    assert.equal(contact.service, "Virtual Guarding / Guard Alternative");
    assert.ok(contact.message.includes(data.location) && contact.message.includes(data.property) && contact.message.includes(data.notes));
    assert.ok(contact.message.length <= 1500);
    assert.equal(virtualGuardingEnquirySchema.safeParse({ ...enquiry, notes: "x".repeat(801) }).success, false);
  });
});