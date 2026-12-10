export function canCompletePickup(inspectionStatus: string) {
  return inspectionStatus === "approved";
}

export function vendorCanOperatePickup(
  pickup: { assigned_vendor_id: string | null; status: string },
  vendorId: string,
) {
  return pickup.assigned_vendor_id === vendorId && pickup.status !== "completed";
}

export function vendorCanReviewInspection(
  pickup: { assigned_vendor_id: string | null; status: string },
  inspection: { vendor_id: string | null; status: string } | null,
  vendorId: string,
) {
  return (
    vendorCanOperatePickup(pickup, vendorId) &&
    inspection !== null &&
    inspection.vendor_id === vendorId &&
    inspection.status !== "approved"
  );
}
