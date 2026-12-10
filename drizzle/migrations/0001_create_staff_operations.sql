create type public.app_role as enum ('admin', 'vendor');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (username = lower(username) and username ~ '^[a-z0-9][a-z0-9._-]{2,31}$'),
  created_at timestamptz not null default now()
);
grant select on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = _user_id and role = _role
  )
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create policy "Staff can read own profile"
on public.profiles for select to authenticated
using (id = auth.uid());
create policy "Master Admin can read staff profiles"
on public.profiles for select to authenticated
using (public.has_role(auth.uid(), 'admin'));
create policy "Staff can read own roles"
on public.user_roles for select to authenticated
using (user_id = auth.uid());
create policy "Master Admin can read staff roles"
on public.user_roles for select to authenticated
using (public.has_role(auth.uid(), 'admin'));

create table public.vendor_accounts (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  status text not null default 'active' check (status in ('active', 'suspended')),
  commission_rate numeric(5,2) not null default 10 check (commission_rate >= 0 and commission_rate <= 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.vendor_accounts to authenticated;
grant all on public.vendor_accounts to service_role;
alter table public.vendor_accounts enable row level security;
create policy "Vendors can read own account"
on public.vendor_accounts for select to authenticated
using (user_id = auth.uid());
create policy "Master Admin can read vendor accounts"
on public.vendor_accounts for select to authenticated
using (public.has_role(auth.uid(), 'admin'));

alter table public.pickup_requests
  add column assigned_vendor_id uuid references public.profiles(id) on delete set null,
  add column assigned_by uuid references public.profiles(id) on delete set null,
  add column assigned_at timestamptz,
  add column inspection_status text not null default 'not_started' check (inspection_status in ('not_started', 'pending', 'approved', 'rejected')),
  add column purchase_price integer check (purchase_price is null or purchase_price >= 0),
  add column commission_amount integer check (commission_amount is null or commission_amount >= 0),
  add column completed_by uuid references public.profiles(id) on delete set null,
  add column completed_by_username text,
  add column completed_at timestamptz,
  add column payment_status text not null default 'pending' check (payment_status in ('pending', 'processing', 'paid', 'failed', 'on_hold')),
  add column payment_reference text,
  add column paid_at timestamptz,
  add column dispute_status text not null default 'none' check (dispute_status in ('none', 'open', 'resolved', 'rejected')),
  add column dispute_notes text,
  add column updated_at timestamptz not null default now();
grant select on public.pickup_requests to authenticated;
create policy "Master Admin can read all pickups"
on public.pickup_requests for select to authenticated
using (public.has_role(auth.uid(), 'admin'));
create policy "Active vendors can read assigned pickups"
on public.pickup_requests for select to authenticated
using (
  assigned_vendor_id = auth.uid()
  and exists (
    select 1 from public.vendor_accounts
    where user_id = auth.uid() and status = 'active'
  )
);

create table public.inspections (
  id uuid primary key default gen_random_uuid(),
  pickup_id uuid not null unique references public.pickup_requests(id) on delete cascade,
  vendor_id uuid references public.profiles(id) on delete set null,
  vendor_username text not null,
  assessment jsonb not null,
  imei text check (imei is null or imei ~ '^[0-9]{15}$'),
  imei2 text check (imei2 is null or imei2 ~ '^[0-9]{15}$'),
  condition_notes text not null default '',
  suggested_price integer check (suggested_price is null or suggested_price >= 0),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  review_notes text not null default '',
  reviewed_by uuid references public.profiles(id) on delete set null,
  submitted_at timestamptz not null default now(),
  reviewed_at timestamptz
);
grant select on public.inspections to authenticated;
grant all on public.inspections to service_role;
alter table public.inspections enable row level security;
create policy "Master Admin can read inspections"
on public.inspections for select to authenticated
using (public.has_role(auth.uid(), 'admin'));
create policy "Active vendors can read own inspections"
on public.inspections for select to authenticated
using (
  vendor_id = auth.uid()
  and exists (select 1 from public.vendor_accounts where user_id = auth.uid() and status = 'active')
);

create table public.inspection_photos (
  id uuid primary key default gen_random_uuid(),
  pickup_id uuid not null references public.pickup_requests(id) on delete cascade,
  vendor_id uuid references public.profiles(id) on delete set null,
  vendor_username text not null,
  kind text not null check (kind in ('device', 'id_proof')),
  path text not null unique,
  content_type text not null check (content_type in ('image/jpeg', 'image/png', 'image/webp')),
  size_bytes integer not null check (size_bytes > 0 and size_bytes <= 8388608),
  created_at timestamptz not null default now()
);
grant select on public.inspection_photos to authenticated;
grant all on public.inspection_photos to service_role;
alter table public.inspection_photos enable row level security;
create policy "Master Admin can read inspection photo records"
on public.inspection_photos for select to authenticated
using (public.has_role(auth.uid(), 'admin'));
create policy "Active vendors can read own inspection photo records"
on public.inspection_photos for select to authenticated
using (
  vendor_id = auth.uid()
  and exists (select 1 from public.vendor_accounts where user_id = auth.uid() and status = 'active')
);

create policy "Master Admin can read private inspection images"
on storage.objects for select to authenticated
using (bucket_id = 'inspection-evidence' and public.has_role(auth.uid(), 'admin'));
create policy "Vendors can read own private inspection images"
on storage.objects for select to authenticated
using (
  bucket_id = 'inspection-evidence'
  and (storage.foldername(name))[1] = auth.uid()::text
  and exists (select 1 from public.vendor_accounts where user_id = auth.uid() and status = 'active')
);

create table public.pickup_events (
  id uuid primary key default gen_random_uuid(),
  pickup_id uuid not null references public.pickup_requests(id) on delete cascade,
  actor_id uuid references public.profiles(id) on delete set null,
  actor_username text not null,
  event_type text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
grant select on public.pickup_events to authenticated;
grant all on public.pickup_events to service_role;
alter table public.pickup_events enable row level security;
create policy "Master Admin can read pickup history"
on public.pickup_events for select to authenticated
using (public.has_role(auth.uid(), 'admin'));
create policy "Active vendors can read assigned pickup history"
on public.pickup_events for select to authenticated
using (
  exists (
    select 1 from public.pickup_requests
    where id = pickup_id and assigned_vendor_id = auth.uid()
  )
  and exists (select 1 from public.vendor_accounts where user_id = auth.uid() and status = 'active')
);

create index pickup_requests_assigned_vendor_idx on public.pickup_requests(assigned_vendor_id, status);
create index pickup_requests_staff_created_at_idx on public.pickup_requests(created_at desc);
create index pickup_requests_staff_mobile_idx on public.pickup_requests(mobile);
create index inspection_photos_pickup_idx on public.inspection_photos(pickup_id, kind);
create index pickup_events_pickup_idx on public.pickup_events(pickup_id, created_at desc);
