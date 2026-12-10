import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import type { Tables } from "@/integrations/supabase/types";
import { saveCustomer, archiveCustomer, createManualPickup } from "@/lib/customer-management.functions";
import { saveCustomerSchema, validateManualPickup, type CustomerDetails } from "@/lib/customer-management";
import { devices, money, timeSlots } from "@/data/devices";
import { pickupToday } from "@/data/pickup-request";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { CustomerDetailsFields } from "./customer-details-form";
import { StatusBadge } from "./staff-shared";

type Customer = Tables<"customers">;
type Pickup = Tables<"pickup_requests">;
const empty: CustomerDetails = { name: "", mobile: "", address: "", pincode: "" };

export function AdminCustomers({ customers, pickups, search, onOpen }: {
  customers: Customer[]; pickups: Pickup[]; search: string; onOpen: (id: string) => void;
}) {
  const [filter, setFilter] = useState("active");
  const [editor, setEditor] = useState<Customer | "new" | null>(null);
  const [pickupCustomer, setPickupCustomer] = useState<Customer | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const archive = useServerFn(archiveCustomer);
  const mutation = useMutation({ mutationFn: archive, onSuccess: async (result) => {
    setExpanded(null);
    await queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
    toast.success(result.archived ? "Customer archived. Pickup and payment history retained." : "Customer restored.");
  }, onError: (error) => toast.error(error.message) });
  const visible = customers.filter((customer) =>
    (filter === "all" || (filter === "archived" ? customer.archived_at !== null : customer.archived_at === null)) &&
    `${customer.name} ${customer.mobile} ${customer.address} ${customer.pincode}`.toLowerCase().includes(search));
  return <section className="staff-panel">
    <div className="staff-section-heading"><div><h2>Customers</h2><p>Save contacts, create pickups and manage details without deleting history.</p></div><Button onClick={() => setEditor("new")}><Plus /> Add customer</Button></div>
    <div className="admin-filter-row"><select aria-label="Customer archive filter" value={filter} onChange={(e) => setFilter(e.target.value)}><option value="active">Active customers</option><option value="archived">Archived customers</option><option value="all">All customers</option></select></div>
    <div className="admin-customer-list">
      {visible.map((customer) => {
        const jobs = pickups.filter((pickup) => pickup.customer_id === customer.id);
        return <article className="admin-customer-card" key={customer.id}>
          <div className="staff-section-heading"><div><h3>{customer.name}</h3><a href={`tel:+91${customer.mobile}`}>+91 {customer.mobile}</a><p>{customer.address || "No address saved"}{customer.pincode && ` · ${customer.pincode}`}</p><small>{jobs.length} pickups · {customer.archived_at ? "Archived" : "Active"}</small></div>
          <div className="staff-row-actions"><Button variant="outline" onClick={() => setEditor(customer)}>Edit customer</Button><Button variant="outline" disabled={Boolean(customer.archived_at)} onClick={() => setPickupCustomer(customer)}>Create pickup</Button>
            <Button variant="ghost" onClick={() => setExpanded(expanded === customer.id ? null : customer.id)}>View customer history</Button>
            <Button variant="ghost" disabled={mutation.isPending} onClick={() => {
              if (customer.archived_at || window.confirm(`Archive ${customer.name}? Pickup and payment history will remain available. You can restore this customer later.`)) mutation.mutate({ data: { customerId: customer.id, archive: !customer.archived_at } });
            }}>{customer.archived_at ? "Restore customer" : "Archive customer"}</Button></div></div>
          {expanded === customer.id && <div className="admin-customer-history">{jobs.length ? jobs.map((job) => <div key={job.id}><strong>{job.device}</strong><span>{job.request_reference}</span><StatusBadge value={job.status} /><span>Purchase: {job.purchase_price === null ? "Not set" : money(job.purchase_price)} · Payment: {job.payment_status} · {job.payment_reference || "No reference"}</span><Button variant="outline" onClick={() => onOpen(job.id)}>Open pickup & payment</Button></div>) : <p>No pickup history. Create a pickup when this customer is ready.</p>}</div>}
        </article>;
      })}
      {!visible.length && <p className="staff-empty">No matching customers.</p>}
    </div>
    {editor && <CustomerDialog customer={editor === "new" ? null : editor} onClose={() => setEditor(null)} />}
    {pickupCustomer && <ManualPickupDialog customer={pickupCustomer} onClose={() => setPickupCustomer(null)} onOpen={onOpen} />}
  </section>;
}

function CustomerDialog({ customer, onClose }: { customer: Customer | null; onClose: () => void }) {
  const [value, setValue] = useState<CustomerDetails>(customer ?? empty);
  const [error, setError] = useState("");
  const save = useServerFn(saveCustomer);
  const queryClient = useQueryClient();
  const mutation = useMutation({ mutationFn: save, onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] }); toast.success("Customer saved."); onClose(); }, onError: (cause) => setError(cause.message) });
  const submit = (event: FormEvent) => { event.preventDefault(); setError(""); const parsed = saveCustomerSchema.safeParse({ ...value, ...(customer ? { customerId: customer.id } : {}) }); if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Check customer details."); return; } mutation.mutate({ data: parsed.data }); };
  return <Dialog open onOpenChange={(open) => !open && !mutation.isPending && onClose()}><DialogContent className="admin-customer-dialog"><DialogTitle>{customer ? "Edit customer" : "Add customer"}</DialogTitle><DialogDescription>Address and pincode are optional for a contact. Editing the contact does not rewrite historical pickup details.</DialogDescription><form onSubmit={submit}><CustomerDetailsFields value={value} onChange={setValue} prefix="contact" />{error && <p role="alert" className="staff-form-error">{error}</p>}<Button type="submit" disabled={mutation.isPending} className="mt-4">{mutation.isPending ? "Saving…" : "Save customer"}</Button></form></DialogContent></Dialog>;
}

function ManualPickupDialog({ customer, onClose, onOpen }: { customer: Customer; onClose: () => void; onOpen: (id: string) => void }) {
  const [modelSearch, setModelSearch] = useState("");
  const [deviceId, setDeviceId] = useState("");
  const [storage, setStorage] = useState("");
  const [date, setDate] = useState(pickupToday());
  const [slot, setSlot] = useState(timeSlots[0] ?? "");
  const [payment, setPayment] = useState<"Instant UPI" | "IMPS Bank Transfer" | "Cash on Pickup">("Instant UPI");
  const [error, setError] = useState("");
  const [submissionKey, setSubmissionKey] = useState("");
  const device = devices.find((item) => item.id === deviceId);
  const matches = devices.filter((item) => `${item.brand} ${item.name}`.toLowerCase().includes(modelSearch.toLowerCase())).slice(0, 80);
  const create = useServerFn(createManualPickup);
  const queryClient = useQueryClient();
  const mutation = useMutation({ mutationFn: create, onSuccess: async (result) => { await queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] }); toast.success("Pickup request created. No dispatch or payment has been made."); onClose(); onOpen(result.pickupId); }, onError: (cause) => setError(cause.message) });
  const submit = (event: FormEvent) => { event.preventDefault(); setError(""); try { const key = submissionKey || crypto.randomUUID(); setSubmissionKey(key); const { data } = validateManualPickup({ customerId: customer.id, submissionKey: key, deviceId, storage, date, slot, payment }); mutation.mutate({ data }); } catch (cause) { setError(cause instanceof Error ? cause.message : "Check pickup details."); } };
  return <Dialog open onOpenChange={(open) => !open && !mutation.isPending && onClose()}><DialogContent className="admin-customer-dialog"><DialogTitle>Create customer pickup</DialogTitle><DialogDescription>For {customer.name}. Requires a complete address and supported pincode. Condition and valuation are not assessed; the vendor sets final terms after inspection.</DialogDescription><form onSubmit={submit} className="admin-manual-pickup-form">
    <Label htmlFor="manual-search">Find device model</Label><Input id="manual-search" value={modelSearch} onChange={(e) => setModelSearch(e.target.value)} placeholder="Search brand or model" />
    <Label htmlFor="manual-model">Device model</Label><select id="manual-model" value={deviceId} onChange={(e) => { setDeviceId(e.target.value); setStorage(""); }} required><option value="">Choose a model</option>{device && !matches.includes(device) && <option value={device.id}>{device.name}</option>}{matches.map((item) => <option key={item.id} value={item.id}>{item.brand} · {item.name}</option>)}</select>
    <Label htmlFor="manual-storage">Device storage</Label><select id="manual-storage" value={storage} onChange={(e) => setStorage(e.target.value)} required><option value="">Choose storage</option>{device?.storage.map((value) => <option key={value}>{value}</option>)}</select>
    <Label htmlFor="manual-date">Pickup date</Label><Input id="manual-date" type="date" min={pickupToday()} value={date} onChange={(e) => setDate(e.target.value)} required />
    <Label htmlFor="manual-slot">Pickup slot</Label><select id="manual-slot" value={slot} onChange={(e) => setSlot(e.target.value)}>{timeSlots.map((value) => <option key={value}>{value}</option>)}</select>
    <Label htmlFor="manual-payment">Payment preference</Label><select id="manual-payment" value={payment} onChange={(e) => setPayment(e.target.value as typeof payment)}>{["Instant UPI", "IMPS Bank Transfer", "Cash on Pickup"].map((value) => <option key={value}>{value}</option>)}</select>
    {error && <p role="alert" className="staff-form-error">{error}</p>}<Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? "Creating…" : "Create pickup request"}</Button>
  </form></DialogContent></Dialog>;
}