import { createServerFn } from "@tanstack/react-start";
import { validatePickupRequest, type PickupRequestInput } from "@/data/pickup-request";

export const requestPickup = createServerFn({ method: "POST" })
  .inputValidator((input: PickupRequestInput) => validatePickupRequest(input))
  .handler(async ({ data: validated }) => {
    const { data, device, condition, total } = validated;
    // Public guest intake: validated inputs may create a request, never read or update one.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const reference = `CZ-${data.submissionKey.toUpperCase()}`;
    const { data: prior, error: priorError } = await supabaseAdmin
      .from("pickup_requests")
      .select("id")
      .eq("submission_key", data.submissionKey)
      .maybeSingle();
    if (priorError) throw new Error("We couldn’t save your request. Please try again.");
    if (prior) return { reference, total };
    const { count, error: countError } = await supabaseAdmin
      .from("pickup_requests")
      .select("id", { count: "exact", head: true })
      .eq("mobile", data.mobile)
      .gte("created_at", new Date(Date.now() - 3600000).toISOString());
    if (countError) throw new Error("We couldn’t save your request. Please try again.");
    if ((count ?? 0) >= 3)
      throw new Error("You’ve already sent several requests. Please call us for help.");
    const { error } = await supabaseAdmin.from("pickup_requests").insert({
      request_reference: reference,
      submission_key: data.submissionKey,
      name: data.name,
      mobile: data.mobile,
      address: data.address,
      pincode: data.pincode,
      device_id: device.id,
      device: `${device.name} · ${data.storage}`,
      storage: data.storage,
      estimated_price: total,
      preferred_date: data.date,
      preferred_slot: data.slot,
      payment: data.payment,
      condition: { ...condition },
      assessment: data.assessment ?? null,
    });
    if (error && error.code !== "23505")
      throw new Error("We couldn’t save your request. Please try again.");
    if (!error) {
      const { sendPickupToTelegram } = await import("./telegram.server");
      await sendPickupToTelegram({
        reference,
        name: data.name,
        mobile: data.mobile,
        address: data.address,
        pincode: data.pincode,
        device: `${device.name} · ${data.storage}`,
        total,
        date: data.date,
        slot: data.slot,
        payment: data.payment,
        promo: data.promo,
        issues: condition.issues,
        accessories: condition.accessories,
        assessment: data.assessment ?? null,
      });
    }
    return { reference, total };
  });
