import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { editPickupCustomerSchema, saveCustomerSchema, archiveCustomerSchema, validateManualPickup, validateCustomerForPickup } from "./customer-management";

export const editPickupCustomer = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => editPickupCustomerSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { requireAdmin, recordEvent } = await import("./staff.server");
    const actor = await requireAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { pickupId, ...details } = data;
    const { data: saved, error } = await supabaseAdmin.from("pickup_requests")
      .update({ ...details, updated_at: new Date().toISOString() })
      .eq("id", pickupId).select("id").maybeSingle();
    if (error || !saved) throw new Error("Could not update this customer's pickup details.");
    await recordEvent(pickupId, actor, "customer_details_updated");
    return { success: true };
  });

export const saveCustomer = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => saveCustomerSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { requireAdmin } = await import("./staff.server");
    await requireAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { customerId, ...details } = data;
    const result = customerId
      ? await supabaseAdmin.from("customers").update({ ...details, updated_at: new Date().toISOString() }).eq("id", customerId).select("id").maybeSingle()
      : await supabaseAdmin.from("customers").insert(details).select("id").single();
    if (result.error?.code === "23505") throw new Error("A customer with this mobile number already exists. Edit or restore that contact instead.");
    if (result.error || !result.data) throw new Error("Could not save the customer.");
    return { customerId: result.data.id };
  });

export const archiveCustomer = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => archiveCustomerSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { requireAdmin } = await import("./staff.server");
    await requireAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: saved, error } = await supabaseAdmin.from("customers")
      .update({ archived_at: data.archive ? new Date().toISOString() : null, updated_at: new Date().toISOString() })
      .eq("id", data.customerId).select("id").maybeSingle();
    if (error || !saved) throw new Error("Could not change the customer archive status.");
    return { success: true, archived: data.archive };
  });

export const createManualPickup = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => validateManualPickup(input))
  .handler(async ({ data: { data, device }, context }) => {
    const { requireAdmin, recordEvent } = await import("./staff.server");
    const actor = await requireAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: customer, error: customerError } = await supabaseAdmin.from("customers").select("*").eq("id", data.customerId).maybeSingle();
    if (customerError || !customer) throw new Error("Customer not found.");
    validateCustomerForPickup(customer);
    const { data: prior } = await supabaseAdmin.from("pickup_requests").select("id, customer_id").eq("submission_key", data.submissionKey).maybeSingle();
    if (prior) {
      if (prior.customer_id !== customer.id) throw new Error("This request key is already used.");
      return { pickupId: prior.id };
    }
    const { data: pickup, error } = await supabaseAdmin.from("pickup_requests").insert({
      customer_id: customer.id, submission_key: data.submissionKey,
      request_reference: `CZ-${data.submissionKey.toUpperCase()}`,
      name: customer.name, mobile: customer.mobile, address: customer.address, pincode: customer.pincode,
      device_id: device.id, device: `${device.name} · ${data.storage}`, storage: data.storage,
      estimated_price: 0, preferred_date: data.date, preferred_slot: data.slot, payment: data.payment,
      condition: { assessmentPending: true }, assessment: null,
    }).select("id").single();
    if (error || !pickup) throw new Error("Could not create the pickup request.");
    await recordEvent(pickup.id, actor, "manual_pickup_created");
    return { pickupId: pickup.id };
  });