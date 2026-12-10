import { createFileRoute, redirect } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  Download,
  LayoutDashboard,
  RefreshCw,
  Smartphone,
  Pencil,
  Plus,
  Search,
  Trash2,
  UserCheck,
  Users,
  WalletCards,
} from "lucide-react";
import { toast } from "sonner";
import {
  getAdminDashboard,
  getStaffSession,
  createVendor,
  updateVendor,
  setVendorStatus,
  deleteVendor,
} from "@/lib/staff.functions";
import { devices, money } from "@/data/devices";
import type { Tables } from "@/integrations/supabase/types";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AdminPickupDetail } from "@/components/sellmyphone/admin-pickup";
import { StatusBadge, formatStaffDate } from "@/components/sellmyphone/staff-shared";
import { matchesOperationsFilters, pickupIsUnassessed } from "@/lib/admin-operations";
import { AdminCustomers } from "@/components/sellmyphone/admin-customers";

export const Route = createFileRoute("/_authenticated/staff/admin")({
  beforeLoad: async () => {
    const staff = await getStaffSession();
    if (staff.role !== "admin") throw redirect({ to: "/staff/vendor" });
  },
  head: () => ({
    meta: [
      { title: "Master Admin Operations — CellZ" },
      {
        name: "description",
        content: "Search CellZ pickups and IMEIs, manage vendors, assignments, payments and disputes.",
      },
      { property: "og:title", content: "CellZ Master Admin Operations" },
      { property: "og:description", content: "Restricted CellZ operations dashboard." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminDashboard,
});

type Tab = "overview" | "pickups" | "vendors" | "customers" | "payments" | "devices";
type VendorEdit = { userId: string; username: string; commissionRate: number };
type VendorView = VendorEdit & { status: string; createdAt: string };
type Pickup = Tables<"pickup_requests">;
type Inspection = Tables<"inspections">;

function AdminDashboard() {
  const fetchDashboard = useServerFn(getAdminDashboard);
  const dashboard = useQuery({ queryKey: ["admin-dashboard"], queryFn: () => fetchDashboard() });
  const [tab, setTab] = useState<Tab>("overview");
  const [selectedPickup, setSelectedPickup] = useState<string | null>(null);
  const [selectedVendor, setSelectedVendor] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [vendorFilter, setVendorFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [editor, setEditor] = useState<VendorEdit | null>(null);
  const [creating, setCreating] = useState(false);
  const openSection = (section: Tab, status = "all", payment = "all") => {
    setTab(section);
    setSearch("");
    setVendorFilter("all");
    setStatusFilter(status);
    setPaymentFilter(payment);
  };
  if (dashboard.isLoading)
    return <div className="staff-loading">Loading Master Admin dashboard…</div>;
  if (dashboard.error || !dashboard.data)
    return (
      <div className="staff-form-error">Could not load the admin dashboard. Please refresh.</div>
    );
  const data = dashboard.data;
  const profileMap = new Map(data.profiles.map((profile) => [profile.id, profile.username]));
  const inspectionByPickup = new Map(data.inspections.map((inspection) => [inspection.pickup_id, inspection]));
  const vendors: VendorView[] = data.vendorAccounts.map((vendor) => ({
    userId: vendor.user_id,
    username: profileMap.get(vendor.user_id) ?? "Deleted user",
    status: vendor.status,
    commissionRate: Number(vendor.commission_rate),
    createdAt: vendor.created_at,
  }));
  const query = search.trim().toLowerCase();
  const pickups = data.pickups.filter((pickup) => {
    const inspection = inspectionByPickup.get(pickup.id);
    const matchesQuery =
      !query ||
      [
        pickup.request_reference,
        pickup.name,
        pickup.mobile,
        pickup.device,
        pickup.pincode,
        pickup.storage,
        profileMap.get(pickup.assigned_vendor_id ?? ""),
        inspection?.imei,
        inspection?.imei2,
      ].some((value) => value?.toLowerCase().includes(query));
    return matchesQuery && matchesOperationsFilters(pickup, {
      status: statusFilter, vendor: vendorFilter, payment: paymentFilter,
    });
  });
  const visibleVendors = vendors.filter(
    (vendor) => !query || vendor.username.toLowerCase().includes(query),
  );
  const openDetail = (id: string) => setSelectedPickup(id);
  const refresh = async () => {
    await dashboard.refetch();
  };

  if (selectedPickup)
    return (
      <main className="staff-main">
        <AdminPickupDetail
          pickupId={selectedPickup}
          vendors={vendors}
          onBack={() => setSelectedPickup(null)}
          onChanged={refresh}
        />
      </main>
    );

  const activeVendor = vendors.find((vendor) => vendor.userId === selectedVendor);
  if (activeVendor)
    return (
      <main className="staff-main">
        <VendorWorkspace
          vendor={activeVendor}
          pickups={data.pickups.filter(
            (pickup) =>
              pickup.assigned_vendor_id === activeVendor.userId ||
              pickup.completed_by === activeVendor.userId,
          )}
          inspectionByPickup={inspectionByPickup}
          profileMap={profileMap}
          onBack={() => setSelectedVendor(null)}
          onOpen={openDetail}
          onEdit={() => setEditor(activeVendor)}
        />
        <VendorDialog
          creating={creating}
          editor={editor}
          setCreating={setCreating}
          setEditor={setEditor}
          refresh={refresh}
        />
      </main>
    );

  const completed = data.pickups.filter((pickup) => pickup.status === "completed");
  const paid = data.pickups.filter((pickup) => pickup.payment_status === "paid");
  const exportReport = () => {
    const escape = (value: unknown) => {
      const text = String(value ?? "");
      const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
      return `"${safe.replaceAll('"', '""')}"`;
    };
    const rows = [
      [
        "Reference",
        "Seller",
        "Mobile",
        "Device",
        "IMEI 1",
        "IMEI 2",
        "Estimate",
        "Purchase price",
        "Commission",
        "Status",
        "Inspection",
        "Vendor",
        "Completed by",
        "Payment",
        "Dispute",
        "Created",
      ],
      ...data.pickups.map((pickup) => {
        const inspection = inspectionByPickup.get(pickup.id);
        return [
          pickup.request_reference,
          pickup.name,
          pickup.mobile,
          pickup.device,
          inspection?.imei,
          inspection?.imei2,
          pickupIsUnassessed(pickup) ? "Not assessed" : pickup.estimated_price,
          pickup.purchase_price,
          pickup.commission_amount,
          pickup.status,
          pickup.inspection_status,
          profileMap.get(pickup.assigned_vendor_id ?? ""),
          pickup.completed_by_username,
          pickup.payment_status,
          pickup.dispute_status,
          pickup.created_at,
        ];
      }),
    ];
    const url = URL.createObjectURL(
      new Blob([rows.map((row) => row.map(escape).join(",")).join("\n")], {
        type: "text/csv;charset=utf-8",
      }),
    );
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `cellz-operations-${new Date().toISOString().slice(0, 10)}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="staff-main admin-command-centre">
      <div className="staff-page-heading">
        <div>
          <p className="section-kicker">Operations command centre</p>
          <h1>Master Admin</h1>
          <p>Assign vendors, trace every device and manage payments from one workspace.</p>
        </div>
        <div className="admin-heading-actions">
        <Button variant="ghost" onClick={refresh} disabled={dashboard.isFetching}>
          <RefreshCw /> {dashboard.isFetching ? "Refreshing…" : "Refresh dashboard"}
        </Button>
        <Button variant="outline" onClick={exportReport}>
          <Download /> Export report
        </Button>
        </div>
      </div>
      <div className="staff-metrics">
        <button
          onClick={() => {
            openSection("pickups");
          }}
        >
          <ClipboardCheck />
          <span>All pickups</span>
          <strong>{data.pickups.length}</strong>
        </button>
        <button onClick={() => openSection("vendors")}>
          <Users />
          <span>Active vendors</span>
          <strong>{vendors.filter((vendor) => vendor.status === "active").length}</strong>
        </button>
        <button
          onClick={() => {
            openSection("pickups", "awaiting_review");
          }}
        >
          <ClipboardCheck />
          <span>Awaiting vendor review</span>
          <strong>
            {data.pickups.filter((pickup) => pickup.inspection_status === "pending").length}
          </strong>
        </button>
        <button onClick={() => openSection("payments")}>
          <CheckCircle2 />
          <span>Completed / paid</span>
          <strong>
            {completed.length} / {paid.length}
          </strong>
        </button>
      </div>
      <div className="admin-workspace">
      <aside className="admin-navigation">
        <p className="admin-navigation-label">WORKSPACE</p>
        <div className="staff-tabs" role="tablist" aria-label="Admin sections" aria-orientation="vertical">
          {(["overview", "pickups", "vendors", "customers", "payments", "devices"] as Tab[]).map((value) => {
            const Icon = { overview: LayoutDashboard, pickups: ClipboardCheck, vendors: Users, customers: UserCheck, payments: WalletCards, devices: Smartphone }[value];
            return <button key={value} id={`admin-tab-${value}`} role="tab" aria-controls="admin-section-content" aria-selected={tab === value} className={tab === value ? "active" : ""}
              onClick={() => openSection(value)}>
              <Icon aria-hidden="true" />{value === "payments" ? "Payments & disputes" : value[0]?.toUpperCase() + value.slice(1)}
            </button>;
          })}
        </div>
        <p className="admin-navigation-note">Master Admin workspace<br />Vendor decisions remain read-only.</p>
      </aside>
      <div className="admin-workspace-content" id="admin-section-content" role="tabpanel" aria-labelledby={`admin-tab-${tab}`}>
      <div className="staff-command-bar">
        <label className="staff-search">
          <Search />
          <Input
            aria-label="Search admin operations"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              if (tab === "overview") setTab("pickups");
            }}
            placeholder={
              tab === "vendors"
                ? "Search vendor username"
                : tab === "devices"
                  ? "Search device catalogue"
                  : "Search reference, customer, mobile, device or IMEI"
            }
          />
        </label>
        {(tab === "pickups" || tab === "payments") && (
          <select
            aria-label="Filter pickups by status"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="all">All statuses</option>
            <option value="unassigned">Unassigned pickups</option>
            <option value="awaiting_review">Awaiting vendor review</option>
            {["requested", "assigned", "on_the_way", "arrived", "inspection", "completed", "cancelled"].map(
              (status) => (
                <option key={status} value={status}>
                  {status.replaceAll("_", " ")}
                </option>
              ),
            )}
          </select>
        )}
      </div>
      {(tab === "pickups" || tab === "payments") && <div className="admin-filter-row">
        <select aria-label="Filter by assigned vendor" value={vendorFilter} onChange={(event) => setVendorFilter(event.target.value)}>
          <option value="all">All vendors</option>
          {vendors.map((vendor) => <option key={vendor.userId} value={vendor.userId}>{vendor.username}</option>)}
        </select>
        {tab === "payments" && <select aria-label="Filter payments and disputes" value={paymentFilter} onChange={(event) => setPaymentFilter(event.target.value)}>
          <option value="all">All payments & disputes</option>
          <option value="open_disputes">Open disputes</option>
          {["pending", "processing", "paid", "failed", "on_hold"].map((value) => <option key={value} value={value}>{value.replaceAll("_", " ")}</option>)}
        </select>}
        <Button variant="ghost" onClick={() => { setSearch(""); setStatusFilter("all"); setVendorFilter("all"); setPaymentFilter("all"); }}>Clear filters</Button>
      </div>}

      {tab === "overview" && (
        <>
        <section className="admin-priority-panel" aria-label="Operations priorities">
          <div><p className="section-kicker">Needs attention</p><h2>Keep your pickups moving.</h2></div>
          <button onClick={() => openSection("pickups", "unassigned")}><strong>{data.pickups.filter((pickup) => matchesOperationsFilters(pickup, { status: "unassigned", vendor: "all", payment: "all" })).length}</strong><span>Awaiting assignment</span><ArrowLeft className="admin-queue-arrow" /></button>
          <button onClick={() => openSection("payments", "all", "open_disputes")}><strong>{data.pickups.filter((pickup) => pickup.dispute_status === "open").length}</strong><span>Open disputes</span><ArrowLeft className="admin-queue-arrow" /></button>
        </section>
        <section className="staff-panel">
          <div className="staff-section-heading">
            <div>
              <h2>Recent pickup requests</h2>
              <p>Open any job for full seller, device, inspection and payment details.</p>
            </div>
            <Button variant="ghost" onClick={() => openSection("pickups")}>
              View all
            </Button>
          </div>
          <PickupTable
            pickups={data.pickups.slice(0, 8)}
            inspectionByPickup={inspectionByPickup}
            profileMap={profileMap}
            onOpen={openDetail}
            onVendorOpen={setSelectedVendor}
          />
        </section>
        </>
      )}

      {tab === "pickups" && (
        <section className="staff-panel">
          <div className="staff-section-heading">
            <div>
              <h2>Pickup operations</h2>
              <p>{pickups.length} matching jobs, including IMEI 1 and IMEI 2 search.</p>
            </div>
          </div>
          <PickupTable
            pickups={pickups}
            inspectionByPickup={inspectionByPickup}
            profileMap={profileMap}
            onOpen={openDetail}
            onVendorOpen={setSelectedVendor}
          />
        </section>
      )}

      {tab === "vendors" && (
        <section className="staff-panel">
          <div className="staff-section-heading">
            <div>
              <h2>Vendor accounts</h2>
              <p>Select a username to open that vendor’s assignments, inspections and completed jobs.</p>
            </div>
            <Button onClick={() => setCreating(true)}>
              <Plus /> Create vendor
            </Button>
          </div>
          <div className="staff-table-wrap">
            <table className="staff-table">
              <thead>
                <tr>
                  <th>Username</th>
                  <th>Commission</th>
                  <th>Status</th>
                  <th>Assigned</th>
                  <th>Completed</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {visibleVendors.map((vendor) => (
                  <tr key={vendor.userId}>
                    <td>
                      <button
                        className="staff-vendor-link"
                        onClick={() => setSelectedVendor(vendor.userId)}
                        aria-label={`Open ${vendor.username} vendor workspace`}
                      >
                        <strong>{vendor.username}</strong>
                        <small>{formatStaffDate(vendor.createdAt)}</small>
                      </button>
                    </td>
                    <td>{vendor.commissionRate}%</td>
                    <td>
                      <StatusBadge value={vendor.status} type="vendor" />
                    </td>
                    <td>
                      {
                        data.pickups.filter(
                          (pickup) =>
                            pickup.assigned_vendor_id === vendor.userId &&
                            pickup.status !== "completed",
                        ).length
                      }
                    </td>
                    <td>
                      {data.pickups.filter((pickup) => pickup.completed_by === vendor.userId).length}
                    </td>
                    <td>
                      <div className="staff-row-actions">
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label={`Edit ${vendor.username}`}
                          onClick={() => setEditor(vendor)}
                        >
                          <Pencil />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={async () => {
                            try {
                              await setVendorStatus({
                                data: {
                                  userId: vendor.userId,
                                  status: vendor.status === "active" ? "suspended" : "active",
                                },
                              });
                              await refresh();
                              toast.success("Vendor status updated.");
                            } catch (error) {
                              toast.error(
                                error instanceof Error ? error.message : "Could not update vendor.",
                              );
                            }
                          }}
                        >
                          {vendor.status === "active" ? "Suspend" : "Activate"}
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label={`Delete ${vendor.username}`}
                          onClick={async () => {
                            if (
                              !window.confirm(
                                `Delete ${vendor.username}? Active assignments will become unassigned; completed history is retained.`,
                              )
                            )
                              return;
                            try {
                              await deleteVendor({ data: { userId: vendor.userId } });
                              await refresh();
                              toast.success("Vendor deleted.");
                            } catch (error) {
                              toast.error(
                                error instanceof Error ? error.message : "Could not delete vendor.",
                              );
                            }
                          }}
                        >
                          <Trash2 />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!visibleVendors.length && (
            <p className="staff-empty">No matching vendors. Create a vendor account or change your search.</p>
          )}
        </section>
      )}

      {tab === "customers" && (
        <AdminCustomers customers={data.customers} pickups={data.pickups} search={query} onOpen={openDetail} />
      )}

      {tab === "payments" && (
        <>
        <section className="admin-payment-summary" aria-label="Payment summary">
          <div><span>Total paid purchase value</span><strong>{money(paid.reduce((sum, pickup) => sum + (pickup.purchase_price ?? 0), 0))}</strong><small>{paid.length} paid pickups</small></div>
          <div><span>Completed, not paid</span><strong>{completed.filter((pickup) => pickup.payment_status !== "paid").length}</strong><small>Check payment records</small></div>
          <div><span>Open disputes</span><strong>{data.pickups.filter((pickup) => pickup.dispute_status === "open").length}</strong><small>All pickup requests</small></div>
        </section>
        <section className="staff-panel">
          <div className="staff-section-heading">
            <div>
              <h2>Payments, commissions and disputes</h2>
              <p>
                Paid purchase total:{" "}
                {money(paid.reduce((sum, pickup) => sum + (pickup.purchase_price ?? 0), 0))}
              </p>
            </div>
            <WalletCards />
          </div>
          <PickupTable
            pickups={pickups.filter(
              (pickup) =>
                pickup.status === "completed" ||
                pickup.dispute_status !== "none" ||
                pickup.payment_status !== "pending",
            )}
            inspectionByPickup={inspectionByPickup}
            profileMap={profileMap}
            onOpen={openDetail}
            onVendorOpen={setSelectedVendor}
            payment
          />
        </section>
        </>
      )}

      {tab === "devices" && (
        <section className="staff-panel">
          <h2>Device catalogue</h2>
          <p className="staff-muted">
            {devices.length} devices across phones, laptops, tablets and watches.
          </p>
          <div className="staff-device-grid">
            {devices
              .filter(
                (device) =>
                  !query || `${device.brand} ${device.name}`.toLowerCase().includes(query),
              )
              .slice(0, 80)
              .map((device) => (
                <article key={device.id}>
                  <span>
                    {device.brand} · {device.category}
                  </span>
                  <strong>{device.name}</strong>
                  <small>{device.storage.join(" / ")}</small>
                </article>
              ))}
          </div>
        </section>
      )}

      </div>
      </div>
      <VendorDialog
        creating={creating}
        editor={editor}
        setCreating={setCreating}
        setEditor={setEditor}
        refresh={refresh}
      />
    </main>
  );
}

function VendorWorkspace({
  vendor,
  pickups,
  inspectionByPickup,
  profileMap,
  onBack,
  onOpen,
  onEdit,
}: {
  vendor: VendorView;
  pickups: Pickup[];
  inspectionByPickup: Map<string, Inspection>;
  profileMap: Map<string, string>;
  onBack: () => void;
  onOpen: (id: string) => void;
  onEdit: () => void;
}) {
  const active = pickups.filter(
    (pickup) => pickup.assigned_vendor_id === vendor.userId && pickup.status !== "completed",
  );
  const completed = pickups.filter((pickup) => pickup.completed_by === vendor.userId);
  const pending = pickups.filter((pickup) => pickup.inspection_status === "pending");
  const purchaseTotal = completed.reduce((sum, pickup) => sum + (pickup.purchase_price ?? 0), 0);
  return (
    <div className="staff-detail-stack">
      <Button variant="ghost" onClick={onBack} className="self-start">
        <ArrowLeft /> Back to all vendors
      </Button>
      <section className="staff-detail-heading vendor-workspace-heading">
        <div>
          <p className="section-kicker">Vendor workspace</p>
          <h1>{vendor.username}</h1>
          <p>Joined {formatStaffDate(vendor.createdAt)} · Default commission {vendor.commissionRate}%</p>
        </div>
        <div className="staff-row-actions">
          <StatusBadge value={vendor.status} type="vendor" />
          <Button variant="outline" onClick={onEdit}>
            <Pencil /> Edit vendor
          </Button>
        </div>
      </section>
      <div className="staff-metrics">
        <div>
          <span>Active assignments</span>
          <strong>{active.length}</strong>
        </div>
        <div>
          <span>Awaiting review</span>
          <strong>{pending.length}</strong>
        </div>
        <div>
          <span>Completed jobs</span>
          <strong>{completed.length}</strong>
        </div>
        <div>
          <span>Completed purchase value</span>
          <strong className="staff-money-metric">{money(purchaseTotal)}</strong>
        </div>
      </div>
      <section className="staff-panel">
        <div className="staff-section-heading">
          <div>
            <h2>Vendor job history</h2>
            <p>Every assigned and completed pickup, with inspection identifiers and current status.</p>
          </div>
        </div>
        <PickupTable
          pickups={pickups}
          inspectionByPickup={inspectionByPickup}
          profileMap={profileMap}
          onOpen={onOpen}
        />
      </section>
    </div>
  );
}

function VendorDialog({
  creating,
  editor,
  setCreating,
  setEditor,
  refresh,
}: {
  creating: boolean;
  editor: VendorEdit | null;
  setCreating: (value: boolean) => void;
  setEditor: (value: VendorEdit | null) => void;
  refresh: () => Promise<void>;
}) {
  return (
    <Dialog
      open={creating || editor !== null}
      onOpenChange={(open) => {
        if (!open) {
          setCreating(false);
          setEditor(null);
        }
      }}
    >
      <DialogContent>
        <DialogTitle>{editor ? "Edit vendor" : "Create vendor"}</DialogTitle>
        <DialogDescription>
          {editor
            ? "Update the username, commission or password. Leave password blank to keep it unchanged."
            : "The vendor can sign in immediately with this username and password."}
        </DialogDescription>
        <VendorEditor
          vendor={editor}
          onDone={async () => {
            setCreating(false);
            setEditor(null);
            await refresh();
          }}
        />
      </DialogContent>
    </Dialog>
  );
}

function VendorEditor({
  vendor,
  onDone,
}: {
  vendor: VendorEdit | null;
  onDone: () => Promise<void>;
}) {
  const [username, setUsername] = useState(vendor?.username ?? "");
  const [password, setPassword] = useState("");
  const [commissionRate, setCommissionRate] = useState(String(vendor?.commissionRate ?? 10));
  const [busy, setBusy] = useState(false);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    try {
      if (vendor)
        await updateVendor({
          data: {
            userId: vendor.userId,
            username,
            password,
            commissionRate: Number(commissionRate),
          },
        });
      else
        await createVendor({
          data: { username, password, commissionRate: Number(commissionRate) },
        });
      toast.success(vendor ? "Vendor updated." : "Vendor created.");
      await onDone();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save vendor.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <form onSubmit={submit} className="staff-vendor-form">
      <div>
        <Label htmlFor="vendor-username">Username</Label>
        <Input
          id="vendor-username"
          autoCapitalize="none"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          required
        />
      </div>
      <div>
        <Label htmlFor="vendor-password">{vendor ? "New password (optional)" : "Password"}</Label>
        <Input
          id="vendor-password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required={!vendor}
          minLength={8}
        />
      </div>
      <div>
        <Label htmlFor="vendor-commission">Commission rate (%)</Label>
        <Input
          id="vendor-commission"
          type="number"
          min="0"
          max="100"
          step="0.01"
          value={commissionRate}
          onChange={(event) => setCommissionRate(event.target.value)}
          required
        />
      </div>
      <Button type="submit" disabled={busy}>
        <UserCheck /> {busy ? "Saving…" : vendor ? "Save vendor" : "Create vendor"}
      </Button>
    </form>
  );
}

function PickupTable({
  pickups,
  inspectionByPickup,
  profileMap,
  onOpen,
  onVendorOpen,
  payment = false,
}: {
  pickups: Pickup[];
  inspectionByPickup: Map<string, Inspection>;
  profileMap: Map<string, string>;
  onOpen: (id: string) => void;
  onVendorOpen?: (id: string) => void;
  payment?: boolean;
}) {
  return (
    <div className="staff-table-wrap">
      <table className="staff-table">
        <thead>
          <tr>
            <th>Request</th>
            <th>Seller / device</th>
            <th>IMEI</th>
            <th>Vendor</th>
            <th>Status</th>
            {payment ? (
              <>
                <th>Purchase / commission</th>
                <th>Payment / dispute</th>
              </>
            ) : (
              <th>Preferred pickup</th>
            )}
            <th />
          </tr>
        </thead>
        <tbody>
          {pickups.map((pickup) => {
            const inspection = inspectionByPickup.get(pickup.id);
            const vendorId = pickup.assigned_vendor_id ?? pickup.completed_by;
            const vendorName =
              pickup.completed_by_username ??
              profileMap.get(pickup.assigned_vendor_id ?? "") ??
              "Unassigned";
            return (
              <tr key={pickup.id}>
                <td>
                  <strong>{pickup.request_reference.slice(0, 15)}…</strong>
                  <small>{formatStaffDate(pickup.created_at)}</small>
                </td>
                <td>
                  {pickup.name}
                  <small>{pickup.device}</small>
                </td>
                <td className="staff-imei-cell">
                  <strong>{inspection?.imei || "—"}</strong>
                  <small>{inspection?.imei2 || "No second IMEI"}</small>
                </td>
                <td>
                  {vendorId && onVendorOpen ? (
                    <button className="staff-table-link" onClick={() => onVendorOpen(vendorId)}>
                      {vendorName}
                    </button>
                  ) : (
                    vendorName
                  )}
                </td>
                <td>
                  <StatusBadge value={pickup.status} />
                  <small>{pickup.inspection_status.replaceAll("_", " ")}</small>
                </td>
                {payment ? (
                  <>
                    <td>
                      {money(pickup.purchase_price ?? 0)}
                      <small>Commission {money(pickup.commission_amount ?? 0)}</small>
                    </td>
                    <td>
                      <StatusBadge value={pickup.payment_status} type="payment" />
                      <small>Dispute: {pickup.dispute_status}</small>
                    </td>
                  </>
                ) : (
                  <td>
                    {pickup.preferred_date}
                    <small>{pickup.preferred_slot}</small>
                  </td>
                )}
                <td>
                  <Button size="sm" variant="outline" onClick={() => onOpen(pickup.id)}>
                    View details
                  </Button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {!pickups.length && <p className="staff-empty">No matching pickup requests.</p>}
    </div>
  );
}

