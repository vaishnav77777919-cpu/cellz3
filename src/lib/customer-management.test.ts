import { describe, expect, it } from "vitest";
import { customerDetailsSchema, editPickupCustomerSchema, validateManualPickup, validateCustomerForPickup } from "./customer-management";

const contact = { name: "Test Customer", mobile: "9876543210", address: "", pincode: "" };
describe("customer management", () => {
  it("allows contact-only customers without a pickup address", () => {
    expect(customerDetailsSchema.safeParse(contact).success).toBe(true);
    expect(customerDetailsSchema.safeParse({ ...contact, mobile: "123" }).success).toBe(false);
  });
  it("requires complete contact details for pickup editing", () => {
    expect(editPickupCustomerSchema.safeParse({ ...contact, pickupId: "11111111-1111-4111-8111-111111111111" }).success).toBe(false);
    expect(editPickupCustomerSchema.safeParse({ ...contact, address: "Test address Delhi", pincode: "110001", pickupId: "11111111-1111-4111-8111-111111111111" }).success).toBe(true);
  });
  it("requires restoration and a supported address before pickup creation", () => {
    expect(() => validateCustomerForPickup({ ...contact, archived_at: "2026-12-10" })).toThrow("Restore");
    expect(() => validateCustomerForPickup({ ...contact, archived_at: null })).toThrow("address");
    expect(() => validateCustomerForPickup({ ...contact, address: "Test address Delhi", pincode: "110001", archived_at: null })).not.toThrow();
  });
  it("validates manual device storage and real future pickup dates", () => {
    const input = { customerId: "11111111-1111-4111-8111-111111111111", submissionKey: "22222222-2222-4222-8222-222222222222", deviceId: "iphone15pro", storage: "128 GB", date: "2026-12-12", slot: "10 AM – 12 PM", payment: "Instant UPI" };
    const now = new Date("2026-12-10T10:00:00Z");
    expect(validateManualPickup(input, now).device.id).toBe("iphone15pro");
    expect(() => validateManualPickup({ ...input, storage: "7 TB" }, now)).toThrow("storage");
    expect(() => validateManualPickup({ ...input, date: "2026-12-09" }, now)).toThrow("future");
    expect(() => validateManualPickup({ ...input, date: "2027-02-30" }, now)).toThrow("future");
  });
});