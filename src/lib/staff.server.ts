import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type { StaffSession } from "./staff";

export interface StaffContext {
  supabase: SupabaseClient<Database>;
  userId: string;
}

export async function staffIdentity(context: StaffContext): Promise<StaffSession> {
  const [{ data: profile, error }, { data: admin }, { data: vendor }] = await Promise.all([
    context.supabase.from("profiles").select("username").eq("id", context.userId).maybeSingle(),
    context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" }),
    context.supabase.rpc("has_role", { _user_id: context.userId, _role: "vendor" }),
  ]);
  if (error || !profile || (!admin && !vendor)) throw new Error("Staff access is not enabled.");
  let vendorStatus: StaffSession["vendorStatus"] = null;
  if (vendor) {
    const { data } = await context.supabase
      .from("vendor_accounts")
      .select("status")
      .eq("user_id", context.userId)
      .maybeSingle();
    vendorStatus = data?.status === "suspended" ? "suspended" : "active";
  }
  return {
    userId: context.userId,
    username: profile.username,
    role: admin ? "admin" : "vendor",
    vendorStatus,
  };
}

export async function requireAdmin(context: StaffContext) {
  const identity = await staffIdentity(context);
  if (identity.role !== "admin") throw new Error("Master Admin access required.");
  return identity;
}

export async function requireActiveVendor(context: StaffContext) {
  const identity = await staffIdentity(context);
  if (identity.role !== "vendor") throw new Error("Vendor access required.");
  if (identity.vendorStatus !== "active") throw new Error("This vendor account is suspended.");
  return identity;
}

export async function recordEvent(
  pickupId: string,
  actor: StaffSession,
  eventType: string,
  details: Record<string, string | number | boolean | null> = {},
) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  await supabaseAdmin.from("pickup_events").insert({
    pickup_id: pickupId,
    actor_id: actor.userId,
    actor_username: actor.username,
    event_type: eventType,
    details,
  });
}

export function publicFileUrl(url: string) {
  const publicBase = process.env["VITE_SUPABASE_URL"];
  if (!publicBase) return url;
  try {
    const parsed = new URL(url);
    const base = new URL(publicBase);
    return `${base.origin}${parsed.pathname}${parsed.search}`;
  } catch {
    return url;
  }
}
