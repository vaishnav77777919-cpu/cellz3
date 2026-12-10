import { z } from "zod";
import {
  devices,
  issueDeductions,
  phoneAssessmentSchema,
  conditionFromPhoneAssessment,
  quote,
  serviceable,
  timeSlots,
} from "./devices";

export const pickupConditionSchema = z.object({
  on: z.boolean(),
  screen: z.number().int().min(0).max(2),
  body: z.number().int().min(0).max(2),
  age: z.number().int().min(0).max(3),
  issues: z
    .array(
      z
        .string()
        .refine(
          (value) =>
            Object.hasOwn(issueDeductions, value) ||
            ["Display / touch functionality", "Calling / network functionality"].includes(value),
        ),
    )
    .max(7),
  accessories: z
    .array(
      z
        .string()
        .refine((value) =>
          ["Original Box", "Charger", "Original Earphone", "Valid GST Bill"].includes(value),
        ),
    )
    .max(4),
});
export const pickupRequestSchema = z.object({
  submissionKey: z.uuid(),
  deviceId: z.string().min(1).max(120),
  storage: z.string().max(20),
  name: z.string().trim().min(2, "Enter your full name.").max(100),
  mobile: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number."),
  address: z.string().trim().min(8, "Enter your complete pickup address.").max(600),
  pincode: z.string().refine(serviceable, "Please enter a supported Delhi NCR or Aligarh pincode."),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  slot: z.string().refine((value) => timeSlots.includes(value), "Choose a pickup time slot."),
  payment: z
    .string()
    .refine(
      (value) => ["Instant UPI", "IMPS Bank Transfer", "Cash on Pickup"].includes(value),
      "Choose a payment preference.",
    ),
  promo: z.enum(["", "BONUS500"]),
  condition: pickupConditionSchema,
  assessment: phoneAssessmentSchema.optional(),
});
export type PickupRequestInput = z.infer<typeof pickupRequestSchema>;
export function pickupToday(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}
export function validatePickupRequest(input: unknown, now = new Date()) {
  const data = pickupRequestSchema.parse(input);
  const device = devices.find((item) => item.id === data.deviceId);
  if (!device || !device.storage.includes(data.storage))
    throw new Error("Choose an available device and storage variant.");
  if (
    Number.isNaN(Date.parse(data.date)) ||
    new Date(data.date).toISOString().slice(0, 10) !== data.date ||
    data.date < pickupToday(now)
  )
    throw new Error("Choose today or a future pickup date.");
  if (device.category === "phone" && !data.assessment)
    throw new Error("Complete your phone condition questions.");
  const condition =
    data.assessment && device.category === "phone"
      ? conditionFromPhoneAssessment(data.assessment)
      : data.condition;
  return {
    data,
    device,
    condition,
    total: quote(device, data.storage, condition, data.promo).total,
  };
}
