import { createFileRoute, Link, Outlet, redirect, useLocation } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, CheckCircle2, ClipboardCheck, MapPin, Phone, Truck } from "lucide-react";
import { getStaffSession, getVendorDashboard } from "@/lib/staff.functions";
import { money } from "@/data/devices";
import { StatusBadge, formatStaffDate } from "@/components/sellmyphone/staff-shared";

export const Route = createFileRoute("/_authenticated/staff/vendor")({
  validateSearch: (search: Record<string, unknown>): { view?: "completed" } =>
    search["view"] === "completed" ? { view: "completed" } : {},
  beforeLoad: async () => {
    const staff = await getStaffSession();
    if (staff.role !== "vendor") throw redirect({ to: "/staff/admin" });
  },
  head: () => ({
    meta: [
      { title: "Vendor Pickups — CellZ" },
      { name: "description", content: "Assigned CellZ pickups, inspections and completed jobs." },
      { property: "og:title", content: "CellZ Vendor Dashboard" },
      { property: "og:description", content: "Restricted vendor pickup dashboard." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: VendorRoute,
});

function VendorRoute() {
  const { pathname } = useLocation();
  return pathname === "/staff/vendor" ? <VendorDashboard /> : <Outlet />;
}

function VendorDashboard() {
  const view = Route.useSearch().view ?? "assigned";
  const fetchDashboard = useServerFn(getVendorDashboard);
  const dashboard = useQuery({ queryKey: ["vendor-dashboard"], queryFn: () => fetchDashboard() });
  if (dashboard.isLoading)
    return <div className="staff-loading">Loading your assigned pickups…</div>;
  if (dashboard.error || !dashboard.data)
    return <div className="staff-form-error">Could not load your assigned pickups.</div>;
  const data = dashboard.data;
  const completed = data.pickups.filter((pickup) => pickup.status === "completed");
  const active = data.pickups.filter((pickup) => pickup.status !== "completed");
  const visible = view === "completed" ? completed : active;
  return (
    <main className="staff-main">
      <div className="staff-page-heading">
        <div>
          <p className="section-kicker">Restricted vendor access</p>
          <h1>{view === "completed" ? "Completed pickups" : "Your assigned pickups"}</h1>
          <p>Only jobs assigned to {data.identity.username} appear here.</p>
        </div>
      </div>
      <div className="staff-metrics staff-metrics-three">
        <div>
          <Truck />
          <span>Active assignments</span>
          <strong>{active.length}</strong>
        </div>
        <div>
          <ClipboardCheck />
          <span>Awaiting approval</span>
          <strong>
            {data.pickups.filter((pickup) => pickup.inspection_status === "pending").length}
          </strong>
        </div>
        <div>
          <CheckCircle2 />
          <span>Completed by you</span>
          <strong>{completed.length}</strong>
        </div>
      </div>
      <div className="staff-tabs">
        <Link to="/staff/vendor" search={{}} className={view === "assigned" ? "active" : ""}>
          Assigned jobs
        </Link>
        <Link
          to="/staff/vendor"
          search={{ view: "completed" }}
          className={view === "completed" ? "active" : ""}
        >
          Completed
        </Link>
      </div>
      <section className="vendor-job-grid">
        {visible.map((pickup) => (
          <article key={pickup.id} className="vendor-job-card">
            <div className="vendor-job-top">
              <div>
                <span className="staff-reference">{pickup.request_reference.slice(0, 18)}…</span>
                <h2>{pickup.device}</h2>
              </div>
              <StatusBadge value={pickup.status} />
            </div>
            <dl>
              <div>
                <MapPin />
                <dt>Pickup</dt>
                <dd>
                  {pickup.address}, {pickup.pincode}
                </dd>
              </div>
              <div>
                <Phone />
                <dt>Seller</dt>
                <dd>
                  {pickup.name} · <a href={`tel:+91${pickup.mobile}`}>+91 {pickup.mobile}</a>
                </dd>
              </div>
            </dl>
            <div className="vendor-job-meta">
              <span>
                {pickup.preferred_date} · {pickup.preferred_slot}
              </span>
              <StatusBadge value={pickup.inspection_status} type="inspection" />
            </div>
            {view === "completed" && (
              <p className="staff-muted">
                Completed {formatStaffDate(pickup.completed_at)} · Purchase{" "}
                {money(pickup.purchase_price ?? 0)} · Commission{" "}
                {money(pickup.commission_amount ?? 0)}
              </p>
            )}
            <Link
              to="/staff/vendor/$pickupId"
              params={{ pickupId: pickup.id }}
              className="vendor-job-open"
            >
              {pickup.status === "completed" ? "View completed job" : "Open pickup and inspection"}
              <ArrowRight />
            </Link>
          </article>
        ))}
      </section>
      {!visible.length && (
        <div className="staff-empty">
          {view === "completed"
            ? "No completed pickups yet."
            : "No active pickups are assigned to you."}
        </div>
      )}
    </main>
  );
}
