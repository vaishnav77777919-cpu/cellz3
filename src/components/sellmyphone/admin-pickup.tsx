import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Clock3, MailWarning, Save } from "lucide-react";
import { toast } from "sonner";
import { money } from "@/data/devices";
import { assignPickup, getPickupDetail, managePaymentDispute } from "@/lib/staff.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { AssessmentReadout, formatStaffDate, PhotoGrid, StatusBadge } from "./staff-shared";
import { PickupCustomerEditor } from "./customer-details-form";
import { paymentDisputeSchema } from "@/lib/staff";
import { pickupIsUnassessed } from "@/lib/admin-operations";

interface VendorChoice {
  userId: string;
  username: string;
  status: string;
  commissionRate: number;
}

export function AdminPickupDetail({
  pickupId,
  vendors,
  onBack,
  onChanged,
}: {
  pickupId: string;
  vendors: VendorChoice[];
  onBack: () => void;
  onChanged: () => Promise<unknown>;
}) {
  const fetchDetail = useServerFn(getPickupDetail);
  const detail = useQuery({
    queryKey: ["admin-pickup", pickupId],
    queryFn: () => fetchDetail({ data: { pickupId } }),
  });
  if (detail.isLoading) return <div className="staff-loading">Loading private pickup details…</div>;
  if (detail.error || !detail.data)
    return <div className="staff-form-error">Could not load this pickup.</div>;
  return (
    <AdminDetailLoaded
      key={`${pickupId}-${detail.data.pickup.updated_at}`}
      data={detail.data}
      vendors={vendors}
      onBack={onBack}
      onChanged={async () => {
        await onChanged();
        await detail.refetch();
      }}
    />
  );
}

function AdminDetailLoaded({
  data,
  vendors,
  onBack,
  onChanged,
}: {
  data: Awaited<ReturnType<typeof getPickupDetail>>;
  vendors: VendorChoice[];
  onBack: () => void;
  onChanged: () => Promise<unknown>;
}) {
  const { pickup, inspection } = data;
  const [vendorId, setVendorId] = useState(pickup.assigned_vendor_id ?? "");
  const [paymentStatus, setPaymentStatus] = useState(pickup.payment_status);
  const [paymentReference, setPaymentReference] = useState(pickup.payment_reference ?? "");
  const [paymentPreference, setPaymentPreference] = useState(pickup.payment);
  const [disputeStatus, setDisputeStatus] = useState(pickup.dispute_status);
  const [disputeNotes, setDisputeNotes] = useState(pickup.dispute_notes ?? "");
  const [busy, setBusy] = useState("");
  const savePaymentFn = useServerFn(managePaymentDispute);
  const queryClient = useQueryClient();
  const paymentMutation = useMutation({ mutationFn: savePaymentFn, onSuccess: async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] }),
      queryClient.invalidateQueries({ queryKey: ["admin-pickup", pickup.id] }),
    ]);
    toast.success("Payment and dispute details saved. This records details only; no money is sent.");
  }, onError: (error) => toast.error(error.message) });
  const assignedName = vendors.find(
    (vendor) => vendor.userId === pickup.assigned_vendor_id,
  )?.username;

  const run = async (name: string, action: () => Promise<unknown>, message: string) => {
    setBusy(name);
    try {
      await action();
      await onChanged();
      toast.success(message);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "The change could not be saved.");
    } finally {
      setBusy("");
    }
  };
  const saveAssignment = () =>
    run(
      "assign",
      async () => {
        if (!vendorId) throw new Error("Choose an active vendor.");
        await assignPickup({ data: { pickupId: pickup.id, vendorId } });
      },
      "Pickup assigned.",
    );
  const savePayment = () => {
    const parsed = paymentDisputeSchema.safeParse({ pickupId: pickup.id, paymentStatus, paymentReference, paymentPreference, disputeStatus, disputeNotes });
    if (!parsed.success) { toast.error(parsed.error.issues[0]?.message ?? "Check payment details."); return; }
    paymentMutation.mutate({ data: parsed.data });
  };

  return (
    <div className="staff-detail-stack">
      <Button variant="ghost" onClick={onBack} className="self-start">
        <ArrowLeft /> Back to dashboard
      </Button>
      <section className="staff-detail-heading">
        <div>
          <p className="section-kicker">Pickup request</p>
          <h2>{pickup.device}</h2>
          <p className="staff-reference">{pickup.request_reference}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <StatusBadge value={pickup.status} />
          <StatusBadge value={pickup.inspection_status} type="inspection" />
        </div>
      </section>

      <div className="staff-detail-grid">
        <section className="staff-panel">
          <h3>Seller and pickup</h3>
          <dl className="staff-definition-list">
            <div>
              <dt>Seller</dt>
              <dd>{pickup.name}</dd>
            </div>
            <div>
              <dt>Mobile</dt>
              <dd>
                <a href={`tel:+91${pickup.mobile}`}>+91 {pickup.mobile}</a>
              </dd>
            </div>
            <div>
              <dt>Address</dt>
              <dd>
                {pickup.address}, {pickup.pincode}
              </dd>
            </div>
            <div>
              <dt>Preferred time</dt>
              <dd>
                {pickup.preferred_date} · {pickup.preferred_slot}
              </dd>
            </div>
            <div>
              <dt>Device / storage</dt>
              <dd>
                {pickup.device} · {pickup.storage}
              </dd>
            </div>
            <div>
              <dt>Payment preference</dt>
              <dd>{pickup.payment}</dd>
            </div>
            <div>
              <dt>Original estimate</dt>
              <dd>{pickupIsUnassessed(pickup) ? "Not assessed" : money(pickup.estimated_price)}</dd>
            </div>
            <div>
              <dt>Assigned vendor</dt>
              <dd>{assignedName ?? "Unassigned"}</dd>
            </div>
            <div>
              <dt>Completed by</dt>
              <dd>{pickup.completed_by_username ?? "—"}</dd>
            </div>
          </dl>
        </section>
        <section className="staff-panel">
          <h3>Vendor assignment</h3>
          <p className="staff-muted">
            Assignment is Admin-only. Inspection decisions, prices and completion are controlled by
            the assigned vendor.
          </p>
          <Label htmlFor="admin-vendor">Active vendor</Label>
          <select
            id="admin-vendor"
            value={vendorId}
            onChange={(event) => setVendorId(event.target.value)}
          >
            <option value="">Choose a vendor</option>
            {vendors
              .filter((vendor) => vendor.status === "active")
              .map((vendor) => (
                <option key={vendor.userId} value={vendor.userId}>
                  {vendor.username} · {vendor.commissionRate}% commission
                </option>
              ))}
          </select>
          <Button
            className="mt-3"
            onClick={saveAssignment}
            disabled={busy !== "" || ["completed", "cancelled"].includes(pickup.status)}
          >
            <Save /> {busy === "assign" ? "Assigning…" : "Assign pickup"}
          </Button>
          {["pending", "approved"].includes(pickup.inspection_status) && (
            <p className="staff-note">Finish the vendor inspection review before reassignment.</p>
          )}
        </section>
      </div>

      <PickupCustomerEditor pickupId={pickup.id} initial={{ name: pickup.name, mobile: pickup.mobile, address: pickup.address, pincode: pickup.pincode }} />

      <section className="staff-panel">
        <div className="staff-section-heading">
          <div>
            <h3>Vendor inspection and questionnaire</h3>
            <p>Every answer and identifier submitted by the assigned vendor.</p>
          </div>
          {inspection && <StatusBadge value={inspection.status} type="inspection" />}
        </div>
        {inspection ? (
          <>
            <p className="staff-muted">
              Submitted by {inspection.vendor_username} · {formatStaffDate(inspection.submitted_at)}
            </p>
            <div className="staff-inspection-identifiers">
              <div>
                <span>IMEI 1</span>
                <strong>{inspection.imei || "Not recorded"}</strong>
              </div>
              <div>
                <span>IMEI 2</span>
                <strong>{inspection.imei2 || "Not recorded"}</strong>
              </div>
              <div>
                <span>Vendor suggested price</span>
                <strong>
                  {inspection.suggested_price === null ? "—" : money(inspection.suggested_price)}
                </strong>
              </div>
            </div>
            <AssessmentReadout assessment={inspection.assessment} />
            <div className="staff-notes">
              <strong>Condition notes</strong>
              <p>{inspection.condition_notes || "No additional notes."}</p>
            </div>
          </>
        ) : (
          <p className="staff-muted">The assigned vendor has not submitted an inspection.</p>
        )}
      </section>

      <section className="staff-panel">
        <h3>Inspection decision and commercial terms</h3>
        <p className="staff-muted">
          Read-only for Master Admin. The assigned vendor approves or rejects the inspection and
          sets these amounts.
        </p>
        <div className="staff-inspection-identifiers">
          <div>
            <span>Decision</span>
            <strong>{inspection?.status.replaceAll("_", " ") ?? "Not submitted"}</strong>
          </div>
          <div>
            <span>Final purchase price</span>
            <strong>{pickup.purchase_price === null ? "—" : money(pickup.purchase_price)}</strong>
          </div>
          <div>
            <span>Vendor commission</span>
            <strong>{pickup.commission_amount === null ? "—" : money(pickup.commission_amount)}</strong>
          </div>
          <div>
            <span>Reviewed at</span>
            <strong>{formatStaffDate(inspection?.reviewed_at ?? null)}</strong>
          </div>
        </div>
        <div className="staff-notes">
          <strong>Vendor review notes</strong>
          <p>{inspection?.review_notes || "No review notes recorded."}</p>
        </div>
      </section>

      <section className="staff-panel">
        <h3>Private device and seller-ID photos</h3>
        <p className="staff-muted">
          These links expire after five minutes. Seller documents are never public.
        </p>
        <PhotoGrid photos={data.photos} />
      </section>

      <section className="staff-panel">
        <h3>Payment and dispute management</h3>
        <p className="staff-muted">Record or correct payment details here. Saving does not send money. Final price and commission remain vendor-controlled.</p>
        <p className="staff-muted">Recorded paid at: {formatStaffDate(pickup.paid_at)}</p>
        <div className="staff-form-grid">
          <div><Label htmlFor="admin-payment-preference">Payment preference</Label><select id="admin-payment-preference" value={paymentPreference} onChange={(event) => setPaymentPreference(event.target.value)}>{["Instant UPI", "IMPS Bank Transfer", "Cash on Pickup"].map((value) => <option key={value}>{value}</option>)}</select></div>
          <div>
            <Label htmlFor="payment-status">Payment status</Label>
            <select
              id="payment-status"
              value={paymentStatus}
              onChange={(event) => setPaymentStatus(event.target.value)}
            >
              {["pending", "processing", "paid", "failed", "on_hold"].map((value) => (
                <option key={value} value={value}>
                  {value.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="payment-reference">Payment reference</Label>
            <Input
              id="payment-reference"
              value={paymentReference}
              onChange={(event) => setPaymentReference(event.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="dispute-status">Dispute status</Label>
            <select
              id="dispute-status"
              value={disputeStatus}
              onChange={(event) => setDisputeStatus(event.target.value)}
            >
              {["none", "open", "resolved", "rejected"].map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </div>
        </div>
        <Label htmlFor="dispute-notes" className="mt-4">
          Dispute notes
        </Label>
        <Textarea
          id="dispute-notes"
          value={disputeNotes}
          onChange={(event) => setDisputeNotes(event.target.value)}
        />
        <Button className="mt-4" onClick={savePayment} disabled={busy !== "" || paymentMutation.isPending}>
          <MailWarning /> Save payment and dispute
        </Button>
        <Button variant="ghost" className="mt-4" disabled={paymentMutation.isPending} onClick={() => {
          if (window.confirm("Clear the current payment reference and return status to pending? History and disputes are retained. Click Save payment and dispute to confirm the change.")) { setPaymentStatus("pending"); setPaymentReference(""); }
        }}>Clear payment details</Button>
      </section>

      <section className="staff-panel">
        <h3>Activity history</h3>
        {data.events.length ? (
          <ol className="staff-timeline">
            {data.events.map((event) => (
              <li key={event.id}>
                <Clock3 />
                <div>
                  <strong>{event.event_type.replaceAll("_", " ")}</strong>
                  <p>
                    {event.actor_username} · {formatStaffDate(event.created_at)}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <p className="staff-muted">No staff activity recorded yet.</p>
        )}
      </section>
    </div>
  );
}
