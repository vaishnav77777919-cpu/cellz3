import { describe, expect, it } from "vitest";
import { matchesOperationsFilters, pickupIsUnassessed } from "./admin-operations";

const pickup = { assigned_vendor_id: "vendor-a", status: "assigned", inspection_status: "pending", payment_status: "pending", dispute_status: "none" };
const all = { status: "all", vendor: "all", payment: "all" };

describe("admin operations filters", () => {
  it("distinguishes manual unassessed pickups from a genuine zero valuation", () => {
    expect(pickupIsUnassessed({ assessment: null, condition: { assessmentPending: true } })).toBe(true);
    expect(pickupIsUnassessed({ assessment: null, condition: { on: false } })).toBe(false);
    expect(pickupIsUnassessed({ assessment: {}, condition: { assessmentPending: true } })).toBe(false);
  });
  it("combines vendor and pickup status filters", () => {
    expect(matchesOperationsFilters(pickup, { ...all, vendor: "vendor-a", status: "assigned" })).toBe(true);
    expect(matchesOperationsFilters(pickup, { ...all, vendor: "vendor-b" })).toBe(false);
    expect(matchesOperationsFilters(pickup, { ...all, status: "completed" })).toBe(false);
  });
  it("shows only actionable unassigned pickups", () => {
    const unassigned = { ...pickup, assigned_vendor_id: null };
    expect(matchesOperationsFilters(unassigned, { ...all, status: "unassigned" })).toBe(true);
    for (const status of ["completed", "cancelled"]) {
      expect(matchesOperationsFilters({ ...unassigned, status }, { ...all, status: "unassigned" })).toBe(false);
    }
  });
  it("filters payment states and open disputes independently of pickup status", () => {
    expect(matchesOperationsFilters(pickup, { ...all, payment: "paid" })).toBe(false);
    expect(matchesOperationsFilters({ ...pickup, payment_status: "paid" }, { ...all, payment: "paid" })).toBe(true);
    expect(matchesOperationsFilters({ ...pickup, dispute_status: "open" }, { ...all, payment: "open_disputes" })).toBe(true);
    expect(matchesOperationsFilters(pickup, { ...all, payment: "open_disputes" })).toBe(false);
  });
  it("uses inspection status for the review queue", () => {
    expect(matchesOperationsFilters(pickup, { ...all, status: "awaiting_review" })).toBe(true);
    expect(matchesOperationsFilters({ ...pickup, inspection_status: "approved" }, { ...all, status: "awaiting_review" })).toBe(false);
  });
});