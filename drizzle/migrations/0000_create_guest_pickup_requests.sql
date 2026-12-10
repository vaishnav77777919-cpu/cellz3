CREATE TABLE public.pickup_requests (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 created_at timestamptz NOT NULL DEFAULT now(),
 request_reference text NOT NULL UNIQUE,
 submission_key uuid NOT NULL UNIQUE,
 name text NOT NULL,
 mobile text NOT NULL,
 address text NOT NULL,
 pincode text NOT NULL,
 device_id text NOT NULL,
 device text NOT NULL,
 storage text NOT NULL,
 estimated_price integer NOT NULL,
 preferred_date date NOT NULL,
 preferred_slot text NOT NULL,
 payment text NOT NULL,
 condition jsonb NOT NULL,
 assessment jsonb,
 status text NOT NULL DEFAULT 'requested'
);
GRANT ALL ON public.pickup_requests TO service_role;
ALTER TABLE public.pickup_requests ENABLE ROW LEVEL SECURITY;
CREATE INDEX pickup_requests_created_at_idx ON public.pickup_requests(created_at DESC);
CREATE INDEX pickup_requests_mobile_created_idx ON public.pickup_requests(mobile, created_at DESC);