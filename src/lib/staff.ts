import { z } from "zod";
import { phoneAssessmentStageComplete, phoneAssessmentStages, type PhoneAssessmentDraft } from "@/data/devices";

export const staffUsernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9][a-z0-9._-]{2,31}$/, "Use 3–32 letters, numbers, dots, dashes or underscores.");
export const staffPasswordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters.")
  .max(72, "Password must be at most 72 characters.");
export const staffEmail = (username: string) =>
  `${staffUsernameSchema.parse(username)}@staff.cellz.internal`;

export type StaffRole = "admin" | "vendor";
export type VendorStatus = "active" | "suspended";
export interface StaffSession {
  userId: string;
  username: string;
  role: StaffRole;
  vendorStatus: VendorStatus | null;
}

export const createVendorSchema = z.object({
  username: staffUsernameSchema,
  password: staffPasswordSchema,
  commissionRate: z.number().min(0).max(100),
});
export const updateVendorSchema = z.object({
  userId: z.uuid(),
  username: staffUsernameSchema,
  password: z.union([staffPasswordSchema, z.literal("")]).optional(),
  commissionRate: z.number().min(0).max(100),
});
export const vendorStatusSchema = z.object({
  userId: z.uuid(),
  status: z.enum(["active", "suspended"]),
});
export const pickupIdSchema = z.object({ pickupId: z.uuid() });
export const assignmentSchema = z.object({ pickupId: z.uuid(), vendorId: z.uuid() });
export const vendorPickupStatusSchema = z.object({
  pickupId: z.uuid(),
  status: z.enum(["on_the_way", "arrived", "inspection", "completed"]),
});
export const inspectionUploadSchema = z.object({
  pickupId: z.uuid(),
  kind: z.enum(["device", "id_proof"]),
  contentType: z.enum(["image/jpeg", "image/png", "image/webp"]),
  sizeBytes: z
    .number()
    .int()
    .min(1)
    .max(8 * 1024 * 1024),
});
export const registerPhotoSchema = inspectionUploadSchema.extend({ path: z.string().max(500) });
export const submitInspectionSchema = z.object({
  pickupId: z.uuid(),
  assessment: z.unknown(),
  imei: z.union([z.string().regex(/^\d{15}$/), z.literal("")]),
  imei2: z.union([z.string().regex(/^\d{15}$/), z.literal("")]),
  conditionNotes: z.string().trim().max(2000),
  suggestedPrice: z.number().int().min(0).max(10_000_000).nullable(),
});

export function inspectionEvidenceErrors(photos: readonly { kind: string }[]) {
  const errors: string[] = [];
  if (!photos.some((photo) => photo.kind === "device")) errors.push("Upload at least one device photo.");
  if (!photos.some((photo) => photo.kind === "id_proof")) errors.push("Upload the seller's ID photo.");
  return errors;
}

export function incompleteInspectionStage(draft: PhoneAssessmentDraft) {
  return phoneAssessmentStages.findIndex((_, index) => !phoneAssessmentStageComplete(draft, index));
}
export const reviewInspectionSchema = z.object({
  pickupId: z.uuid(),
  decision: z.enum(["approved", "rejected"]),
  purchasePrice: z.number().int().min(0).max(10_000_000).nullable(),
  commissionAmount: z.number().int().min(0).max(10_000_000).nullable(),
  reviewNotes: z.string().trim().max(2000),
});
export const paymentDisputeSchema = z.object({
  pickupId: z.uuid(),
  paymentStatus: z.enum(["pending", "processing", "paid", "failed", "on_hold"]),
  paymentReference: z.string().trim().max(100),
  disputeStatus: z.enum(["none", "open", "resolved", "rejected"]),
  disputeNotes: z.string().trim().max(2000),
  paymentPreference: z.enum(["Instant UPI", "IMPS Bank Transfer", "Cash on Pickup"]).optional(),
});

export const pickupStatusLabels: Record<string, string> = {
  requested: "Requested",
  assigned: "Assigned",
  on_the_way: "On the way",
  arrived: "Arrived",
  inspection: "Inspection",
  completed: "Completed",
  cancelled: "Cancelled",
};
export const inspectionStatusLabels: Record<string, string> = {
  not_started: "Not started",
  pending: "Awaiting approval",
  approved: "Approved",
  rejected: "Needs re-inspection",
};
