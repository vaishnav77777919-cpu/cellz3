type OperationsPickup = {
  assigned_vendor_id: string | null;
  status: string;
  inspection_status: string;
  payment_status: string;
  dispute_status: string;
};

export function pickupIsUnassessed(pickup: { condition: unknown; assessment: unknown }) {
  return pickup.assessment === null && typeof pickup.condition === "object" && pickup.condition !== null &&
    "assessmentPending" in pickup.condition && pickup.condition.assessmentPending === true;
}

export function matchesOperationsFilters(
  pickup: OperationsPickup,
  filters: { status: string; vendor: string; payment: string },
) {
  const statusMatches = filters.status === "all" ||
    (filters.status === "awaiting_review"
      ? pickup.inspection_status === "pending"
      : filters.status === "unassigned"
        ? pickup.assigned_vendor_id === null && !["completed", "cancelled"].includes(pickup.status)
        : pickup.status === filters.status);
  const vendorMatches = filters.vendor === "all" || pickup.assigned_vendor_id === filters.vendor;
  const paymentMatches = filters.payment === "all" ||
    (filters.payment === "open_disputes"
      ? pickup.dispute_status === "open"
      : pickup.payment_status === filters.payment);
  return statusMatches && vendorMatches && paymentMatches;
}