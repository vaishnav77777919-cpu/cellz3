import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { editPickupCustomer } from "@/lib/customer-management.functions";
import { editPickupCustomerSchema, type CustomerDetails } from "@/lib/customer-management";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export function CustomerDetailsFields({ value, onChange, prefix }: {
  value: CustomerDetails; onChange: (value: CustomerDetails) => void; prefix: string;
}) {
  return <div className="staff-form-grid">
    <div><Label htmlFor={`${prefix}-name`}>Customer name</Label><Input id={`${prefix}-name`} value={value.name} onChange={(e) => onChange({ ...value, name: e.target.value })} maxLength={100} required /></div>
    <div><Label htmlFor={`${prefix}-mobile`}>Customer mobile</Label><Input id={`${prefix}-mobile`} value={value.mobile} onChange={(e) => onChange({ ...value, mobile: e.target.value })} inputMode="numeric" maxLength={10} required /></div>
    <div><Label htmlFor={`${prefix}-address`}>Customer address</Label><Textarea id={`${prefix}-address`} value={value.address} onChange={(e) => onChange({ ...value, address: e.target.value })} maxLength={600} /></div>
    <div><Label htmlFor={`${prefix}-pincode`}>Customer pincode</Label><Input id={`${prefix}-pincode`} value={value.pincode} onChange={(e) => onChange({ ...value, pincode: e.target.value })} inputMode="numeric" maxLength={6} /></div>
  </div>;
}

export function PickupCustomerEditor({ pickupId, initial }: { pickupId: string; initial: CustomerDetails }) {
  const [value, setValue] = useState(initial);
  const [error, setError] = useState("");
  const save = useServerFn(editPickupCustomer);
  const queryClient = useQueryClient();
  const mutation = useMutation({ mutationFn: save, onSuccess: async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] }),
      queryClient.invalidateQueries({ queryKey: ["admin-pickup", pickupId] }),
    ]);
    toast.success("Customer details saved.");
  }, onError: (cause) => setError(cause instanceof Error ? cause.message : "Could not save customer details.") });
  const submit = (event: FormEvent) => {
    event.preventDefault(); setError("");
    const parsed = editPickupCustomerSchema.safeParse({ pickupId, ...value });
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Check customer details."); return; }
    mutation.mutate({ data: parsed.data });
  };
  return <section className="staff-panel"><h3>Edit customer details</h3><p className="staff-muted">Updates this pickup only. Other requests and inspection decisions are unchanged.</p>
    <form onSubmit={submit}><CustomerDetailsFields value={value} onChange={setValue} prefix="pickup-customer" />
      {error && <p role="alert" className="staff-form-error">{error}</p>}
      <Button type="submit" className="mt-4" disabled={mutation.isPending}>{mutation.isPending ? "Saving…" : "Save customer details"}</Button>
    </form></section>;
}