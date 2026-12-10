create index inspection_photos_vendor_idx on public.inspection_photos(vendor_id);
create index inspections_vendor_idx on public.inspections(vendor_id);
create index inspections_reviewed_by_idx on public.inspections(reviewed_by);
create index pickup_events_actor_idx on public.pickup_events(actor_id);
create index pickup_requests_assigned_by_idx on public.pickup_requests(assigned_by);
create index pickup_requests_completed_by_idx on public.pickup_requests(completed_by);
drop index public.pickup_requests_staff_created_at_idx;
