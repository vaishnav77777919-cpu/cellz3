import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { derivePhoneAssessment, devices, phoneAssessmentSchema } from "@/data/devices";
import { canCompletePickup, vendorCanOperatePickup, vendorCanReviewInspection } from "./staff-rules";
import {
  assignmentSchema,
  createVendorSchema,
  inspectionUploadSchema,
  inspectionEvidenceErrors,
  paymentDisputeSchema,
  pickupIdSchema,
  registerPhotoSchema,
  reviewInspectionSchema,
  staffEmail,
  submitInspectionSchema,
  updateVendorSchema,
  vendorPickupStatusSchema,
  vendorStatusSchema,
} from "./staff";

export const getStaffSession = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { staffIdentity } = await import("./staff.server");
    return staffIdentity(context);
  });

export const getAdminDashboard = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { requireAdmin } = await import("./staff.server");
    await requireAdmin(context);
    const [pickups, vendorAccounts, profiles, inspections, photos, customers] = await Promise.all([
      context.supabase
        .from("pickup_requests")
        .select("*")
        .order("created_at", { ascending: false }),
      context.supabase
        .from("vendor_accounts")
        .select("*")
        .order("created_at", { ascending: false }),
      context.supabase.from("profiles").select("id, username, created_at"),
      context.supabase.from("inspections").select("*").order("submitted_at", { ascending: false }),
      context.supabase
        .from("inspection_photos")
        .select(
          "id, pickup_id, vendor_id, vendor_username, kind, path, content_type, size_bytes, created_at",
        ),
      context.supabase.from("customers").select("*").order("created_at", { ascending: false }),
    ]);
    for (const result of [pickups, vendorAccounts, profiles, inspections, photos, customers]) {
      if (result.error) throw new Error("Could not load the Master Admin dashboard.");
    }
    return {
      pickups: pickups.data ?? [],
      vendorAccounts: vendorAccounts.data ?? [],
      profiles: profiles.data ?? [],
      inspections: inspections.data ?? [],
      photos: photos.data ?? [],
      customers: customers.data ?? [],
    };
  });

export const getVendorDashboard = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { requireActiveVendor } = await import("./staff.server");
    const identity = await requireActiveVendor(context);
    const [pickups, inspections, photos] = await Promise.all([
      context.supabase
        .from("pickup_requests")
        .select("*")
        .order("created_at", { ascending: false }),
      context.supabase.from("inspections").select("*").order("submitted_at", { ascending: false }),
      context.supabase
        .from("inspection_photos")
        .select(
          "id, pickup_id, vendor_id, vendor_username, kind, path, content_type, size_bytes, created_at",
        ),
    ]);
    if (pickups.error || inspections.error || photos.error)
      throw new Error("Could not load assigned pickups.");
    return {
      identity,
      pickups: pickups.data ?? [],
      inspections: inspections.data ?? [],
      photos: photos.data ?? [],
    };
  });

export const getPickupDetail = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => pickupIdSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { staffIdentity, publicFileUrl } = await import("./staff.server");
    const identity = await staffIdentity(context);
    if (identity.vendorStatus === "suspended") throw new Error("This vendor account is suspended.");
    const { data: pickup, error } = await context.supabase
      .from("pickup_requests")
      .select("*")
      .eq("id", data.pickupId)
      .maybeSingle();
    if (error || !pickup) throw new Error("Pickup not found or not assigned to this vendor.");
    const [inspectionResult, photosResult, eventsResult] = await Promise.all([
      context.supabase.from("inspections").select("*").eq("pickup_id", pickup.id).maybeSingle(),
      context.supabase.from("inspection_photos").select("*").eq("pickup_id", pickup.id),
      context.supabase
        .from("pickup_events")
        .select("*")
        .eq("pickup_id", pickup.id)
        .order("created_at", { ascending: false }),
    ]);
    if (inspectionResult.error || photosResult.error || eventsResult.error)
      throw new Error("Could not load the complete pickup details.");
    let photos = photosResult.data.map((photo) => ({ ...photo, url: "" }));
    if (photos.length) {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      photos = await Promise.all(
        photos.map(async (photo) => {
          const { data: signed, error: signError } = await supabaseAdmin.storage
            .from("inspection-evidence")
            .createSignedUrl(photo.path, 300);
          if (signError) return photo;
          return { ...photo, url: publicFileUrl(signed.signedUrl) };
        }),
      );
    }
    return {
      identity,
      pickup,
      inspection: inspectionResult.data,
      photos,
      events: eventsResult.data,
    };
  });

export const createVendor = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => createVendorSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { requireAdmin } = await import("./staff.server");
    await requireAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: existing } = await supabaseAdmin
      .from("profiles")
      .select("id")
      .eq("username", data.username)
      .maybeSingle();
    if (existing) throw new Error("That username is already in use.");
    const { data: created, error } = await supabaseAdmin.auth.admin.createUser({
      email: staffEmail(data.username),
      password: data.password,
      email_confirm: true,
    });
    if (error || !created.user) throw new Error("Could not create the vendor account.");
    const userId = created.user.id;
    const cleanup = async () => supabaseAdmin.auth.admin.deleteUser(userId);
    const { error: profileError } = await supabaseAdmin
      .from("profiles")
      .insert({ id: userId, username: data.username });
    if (profileError) {
      await cleanup();
      throw new Error("Could not create the vendor profile.");
    }
    const { error: roleError } = await supabaseAdmin
      .from("user_roles")
      .insert({ user_id: userId, role: "vendor" });
    const { error: accountError } = await supabaseAdmin.from("vendor_accounts").insert({
      user_id: userId,
      commission_rate: data.commissionRate,
    });
    if (roleError || accountError) {
      await cleanup();
      throw new Error("Could not finish creating the vendor account.");
    }
    return { userId, username: data.username };
  });

export const updateVendor = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => updateVendorSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { requireAdmin } = await import("./staff.server");
    await requireAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: account } = await supabaseAdmin
      .from("vendor_accounts")
      .select("user_id")
      .eq("user_id", data.userId)
      .maybeSingle();
    if (!account) throw new Error("Vendor account not found.");
    const { error: authError } = await supabaseAdmin.auth.admin.updateUserById(data.userId, {
      email: staffEmail(data.username),
      ...(data.password ? { password: data.password } : {}),
    });
    if (authError) throw new Error("Could not update the vendor sign-in.");
    const { error: profileError } = await supabaseAdmin
      .from("profiles")
      .update({ username: data.username })
      .eq("id", data.userId);
    const { error: accountError } = await supabaseAdmin
      .from("vendor_accounts")
      .update({ commission_rate: data.commissionRate, updated_at: new Date().toISOString() })
      .eq("user_id", data.userId);
    if (profileError || accountError) throw new Error("Could not save all vendor changes.");
    return { success: true };
  });

export const setVendorStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => vendorStatusSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { requireAdmin } = await import("./staff.server");
    await requireAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("vendor_accounts")
      .update({ status: data.status, updated_at: new Date().toISOString() })
      .eq("user_id", data.userId);
    if (error) throw new Error("Could not update the vendor status.");
    return { success: true };
  });

export const deleteVendor = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => vendorStatusSchema.pick({ userId: true }).parse(input))
  .handler(async ({ data, context }) => {
    const { requireAdmin, recordEvent } = await import("./staff.server");
    const actor = await requireAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: vendor } = await supabaseAdmin
      .from("vendor_accounts")
      .select("user_id")
      .eq("user_id", data.userId)
      .maybeSingle();
    if (!vendor) throw new Error("Vendor account not found.");
    const { data: assigned } = await supabaseAdmin
      .from("pickup_requests")
      .select("id")
      .eq("assigned_vendor_id", data.userId)
      .neq("status", "completed");
    for (const pickup of assigned ?? []) {
      await supabaseAdmin
        .from("pickup_requests")
        .update({
          assigned_vendor_id: null,
          assigned_by: null,
          assigned_at: null,
          status: "requested",
          updated_at: new Date().toISOString(),
        })
        .eq("id", pickup.id);
      await recordEvent(pickup.id, actor, "vendor_deleted_unassigned");
    }
    const { error } = await supabaseAdmin.auth.admin.deleteUser(data.userId);
    if (error) throw new Error("Could not delete the vendor account.");
    return { success: true };
  });

export const assignPickup = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => assignmentSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { requireAdmin, recordEvent } = await import("./staff.server");
    const actor = await requireAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: vendor } = await supabaseAdmin
      .from("vendor_accounts")
      .select("user_id, status, profiles(username)")
      .eq("user_id", data.vendorId)
      .maybeSingle();
    if (!vendor || vendor.status !== "active") throw new Error("Choose an active vendor.");
    const { data: pickup } = await supabaseAdmin
      .from("pickup_requests")
      .select("id, status, inspection_status")
      .eq("id", data.pickupId)
      .maybeSingle();
    if (!pickup || ["completed", "cancelled"].includes(pickup.status))
      throw new Error("This pickup cannot be reassigned.");
    if (["pending", "approved"].includes(pickup.inspection_status))
      throw new Error("Finish the inspection review before reassignment.");
    const { error } = await supabaseAdmin
      .from("pickup_requests")
      .update({
        assigned_vendor_id: data.vendorId,
        assigned_by: actor.userId,
        assigned_at: new Date().toISOString(),
        status: "assigned",
        updated_at: new Date().toISOString(),
      })
      .eq("id", data.pickupId);
    if (error) throw new Error("Could not assign this pickup.");
    await recordEvent(data.pickupId, actor, "pickup_assigned", { vendorId: data.vendorId });
    return { success: true };
  });

export const updateVendorPickupStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => vendorPickupStatusSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { requireActiveVendor, recordEvent } = await import("./staff.server");
    const actor = await requireActiveVendor(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: pickup } = await supabaseAdmin
      .from("pickup_requests")
      .select("id, assigned_vendor_id, inspection_status, status")
      .eq("id", data.pickupId)
      .maybeSingle();
    if (!pickup || !vendorCanOperatePickup(pickup, actor.userId))
      throw new Error("This pickup is not available to this vendor.");
    if (data.status === "completed" && !canCompletePickup(pickup.inspection_status))
      throw new Error("Approve the inspection and set the final price before completion.");
    const { error } = await supabaseAdmin
      .from("pickup_requests")
      .update({
        status: data.status,
        ...(data.status === "completed"
          ? {
              completed_by: actor.userId,
              completed_by_username: actor.username,
              completed_at: new Date().toISOString(),
            }
          : {}),
        updated_at: new Date().toISOString(),
      })
      .eq("id", data.pickupId);
    if (error) throw new Error("Could not update the pickup status.");
    await recordEvent(data.pickupId, actor, `status_${data.status}`);
    return { success: true };
  });

export const createInspectionUpload = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => inspectionUploadSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { requireActiveVendor } = await import("./staff.server");
    const actor = await requireActiveVendor(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: pickup } = await supabaseAdmin
      .from("pickup_requests")
      .select("id")
      .eq("id", data.pickupId)
      .eq("assigned_vendor_id", actor.userId)
      .neq("status", "completed")
      .maybeSingle();
    if (!pickup) throw new Error("This pickup is not assigned to you.");
    const extension =
      data.contentType === "image/png" ? "png" : data.contentType === "image/webp" ? "webp" : "jpg";
    const path = `${actor.userId}/${data.pickupId}/${crypto.randomUUID()}-${data.kind}.${extension}`;
    const { data: upload, error } = await supabaseAdmin.storage
      .from("inspection-evidence")
      .createSignedUploadUrl(path);
    if (error) throw new Error("Could not prepare the private photo upload.");
    return { path, token: upload.token };
  });

export const registerInspectionPhoto = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => registerPhotoSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { requireActiveVendor } = await import("./staff.server");
    const actor = await requireActiveVendor(context);
    const prefix = `${actor.userId}/${data.pickupId}/`;
    if (
      !data.path.startsWith(prefix) ||
      !data.path.endsWith(
        `-${data.kind}.${data.contentType === "image/png" ? "png" : data.contentType === "image/webp" ? "webp" : "jpg"}`,
      )
    )
      throw new Error("Invalid inspection photo path.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: pickup } = await supabaseAdmin
      .from("pickup_requests")
      .select("id")
      .eq("id", data.pickupId)
      .eq("assigned_vendor_id", actor.userId)
      .maybeSingle();
    if (!pickup) throw new Error("This pickup is not assigned to you.");
    const folder = `${actor.userId}/${data.pickupId}`;
    const filename = data.path.slice(prefix.length);
    const { data: storedFiles, error: storageError } = await supabaseAdmin.storage
      .from("inspection-evidence")
      .list(folder, { search: filename, limit: 1 });
    if (storageError || !storedFiles?.some((file) => file.name === filename))
      throw new Error("The uploaded image could not be verified. Please upload it again.");
    const { error } = await supabaseAdmin.from("inspection_photos").insert({
      pickup_id: data.pickupId,
      vendor_id: actor.userId,
      vendor_username: actor.username,
      kind: data.kind,
      path: data.path,
      content_type: data.contentType,
      size_bytes: data.sizeBytes,
    });
    if (error) throw new Error("The photo uploaded but could not be registered. Please try again.");
    return { success: true };
  });

export const submitInspection = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => submitInspectionSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { requireActiveVendor, recordEvent } = await import("./staff.server");
    const actor = await requireActiveVendor(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: pickup } = await supabaseAdmin
      .from("pickup_requests")
      .select("id, device_id, condition, assessment, assigned_vendor_id, status")
      .eq("id", data.pickupId)
      .maybeSingle();
    if (!pickup || pickup.assigned_vendor_id !== actor.userId || pickup.status === "completed")
      throw new Error("This pickup is not available for inspection.");
    const device = devices.find((item) => item.id === pickup.device_id);
    const assessment =
      device?.category === "phone" && pickup.assessment !== null
        ? phoneAssessmentSchema.parse(derivePhoneAssessment(data.assessment as never))
        : pickup.condition;
    const { data: photos } = await supabaseAdmin
      .from("inspection_photos")
      .select("kind")
      .eq("pickup_id", data.pickupId)
      .eq("vendor_id", actor.userId);
    const evidenceErrors = inspectionEvidenceErrors(photos ?? []);
    if (evidenceErrors.length) throw new Error(evidenceErrors.join(" "));
    const { error } = await supabaseAdmin.from("inspections").upsert(
      {
        pickup_id: data.pickupId,
        vendor_id: actor.userId,
        vendor_username: actor.username,
        assessment,
        imei: data.imei || null,
        imei2: data.imei2 || null,
        condition_notes: data.conditionNotes,
        suggested_price: data.suggestedPrice,
        status: "pending",
        review_notes: "",
        reviewed_by: null,
        reviewed_at: null,
        submitted_at: new Date().toISOString(),
      },
      { onConflict: "pickup_id" },
    );
    if (error) throw new Error("Could not submit the inspection.");
    await supabaseAdmin
      .from("pickup_requests")
      .update({
        status: "inspection",
        inspection_status: "pending",
        updated_at: new Date().toISOString(),
      })
      .eq("id", data.pickupId);
    await recordEvent(data.pickupId, actor, "inspection_submitted", {
      imeiRecorded: Boolean(data.imei),
      suggestedPrice: data.suggestedPrice,
    });
    return { success: true };
  });

export const reviewInspection = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => reviewInspectionSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { requireActiveVendor, recordEvent } = await import("./staff.server");
    const actor = await requireActiveVendor(context);
    if (data.decision === "approved" && data.purchasePrice === null)
      throw new Error("Set a purchase price before approving the inspection.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [{ data: pickup }, { data: inspection }] = await Promise.all([
      supabaseAdmin
        .from("pickup_requests")
        .select("id, assigned_vendor_id, status")
        .eq("id", data.pickupId)
        .maybeSingle(),
      supabaseAdmin
        .from("inspections")
        .select("id, vendor_id, vendor_username, status")
        .eq("pickup_id", data.pickupId)
        .maybeSingle(),
    ]);
    if (!inspection) throw new Error("Submit the inspection before reviewing it.");
    if (!pickup || !vendorCanReviewInspection(pickup, inspection, actor.userId))
      throw new Error("Only the assigned active vendor can review this inspection.");
    let commission = data.commissionAmount;
    if (data.decision === "approved" && commission === null) {
      const { data: vendor } = await supabaseAdmin
        .from("vendor_accounts")
        .select("commission_rate")
        .eq("user_id", actor.userId)
        .maybeSingle();
      commission = Math.round(
        ((data.purchasePrice ?? 0) * Number(vendor?.commission_rate ?? 0)) / 100,
      );
    }
    const approved = data.decision === "approved";
    const { error: inspectionError } = await supabaseAdmin
      .from("inspections")
      .update({
        status: data.decision,
        review_notes: data.reviewNotes,
        reviewed_by: actor.userId,
        reviewed_at: new Date().toISOString(),
      })
      .eq("id", inspection.id)
      .eq("vendor_id", actor.userId);
    const { error: pickupError } = await supabaseAdmin
      .from("pickup_requests")
      .update({
        inspection_status: data.decision,
        purchase_price: approved ? data.purchasePrice : null,
        commission_amount: approved ? commission : null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", data.pickupId)
      .eq("assigned_vendor_id", actor.userId);
    if (inspectionError || pickupError) throw new Error("Could not save the inspection review.");
    await recordEvent(data.pickupId, actor, `inspection_${data.decision}`, {
      purchasePrice: approved ? data.purchasePrice : null,
      commissionAmount: approved ? commission : null,
      vendor: actor.username,
    });
    return { success: true };
  });

export const managePaymentDispute = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => paymentDisputeSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { requireAdmin, recordEvent } = await import("./staff.server");
    const actor = await requireAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: prior, error: priorError } = await supabaseAdmin.from("pickup_requests").select("id, paid_at").eq("id", data.pickupId).maybeSingle();
    if (priorError || !prior) throw new Error("Pickup not found.");
    const { data: saved, error } = await supabaseAdmin
      .from("pickup_requests")
      .update({
        payment_status: data.paymentStatus,
        payment_reference: data.paymentReference || null,
        ...(data.paymentPreference ? { payment: data.paymentPreference } : {}),
        paid_at: data.paymentStatus === "paid" ? prior.paid_at ?? new Date().toISOString() : null,
        dispute_status: data.disputeStatus,
        dispute_notes: data.disputeNotes || null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", data.pickupId).select("id").maybeSingle();
    if (error || !saved) throw new Error("Could not save payment and dispute details.");
    await recordEvent(data.pickupId, actor, "payment_dispute_updated", {
      paymentStatus: data.paymentStatus,
      disputeStatus: data.disputeStatus,
    });
    return { success: true };
  });
