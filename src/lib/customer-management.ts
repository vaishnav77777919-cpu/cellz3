import { z } from "zod";
import { devices, serviceable, timeSlots } from "@/data/devices";
import { pickupToday } from "@/data/pickup-request";

export const customerDetailsSchema = z.object({
  name: z.string().trim().min(2, "Enter the customer's full name.").max(100),
  mobile: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number."),
  address: z.string().trim().max(600),
  pincode: z.union([z.literal(""), z.string().regex(/^[1-9]\d{5}$/, "Enter a valid six-digit pincode.")]),
});
export const editPickupCustomerSchema = customerDetailsSchema.extend({
  pickupId: z.uuid(),
  address: z.string().trim().min(8, "Enter the complete pickup address.").max(600),
  pincode: z.string().regex(/^[1-9]\d{5}$/, "Enter a valid six-digit pincode."),
});
export type CustomerDetails = z.infer<typeof customerDetailsSchema>;
export const saveCustomerSchema = customerDetailsSchema.extend({ customerId: z.uuid().optional() });
export const archiveCustomerSchema = z.object({ customerId: z.uuid(), archive: z.boolean() });
export const manualPickupSchema = z.object({
  customerId: z.uuid(), submissionKey: z.uuid(),
  deviceId: z.string().min(1), storage: z.string().min(1),
  date: z.string(), slot: z.string().refine((value) => timeSlots.includes(value), "Choose a pickup slot."),
  payment: z.enum(["Instant UPI", "IMPS Bank Transfer", "Cash on Pickup"]),
});
export function validateManualPickup(input: unknown, now = new Date()) {
  const data = manualPickupSchema.parse(input);
  const device = devices.find((item) => item.id === data.deviceId);
  if (!device || !device.storage.includes(data.storage)) throw new Error("Choose an available model and storage.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data.date) || Number.isNaN(Date.parse(data.date)) || new Date(data.date).toISOString().slice(0, 10) !== data.date || data.date < pickupToday(now)) throw new Error("Choose today or a future pickup date.");
  return { data, device };
}
export function validateCustomerForPickup(customer: CustomerDetails & { archived_at: string | null }) {
  if (customer.archived_at) throw new Error("Restore this customer before creating a pickup.");
  if (customer.address.length < 8 || !serviceable(customer.pincode)) throw new Error("Add a complete address and supported pickup pincode first.");
}