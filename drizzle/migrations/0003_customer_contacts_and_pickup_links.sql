CREATE TABLE public.customers (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 name text NOT NULL,
 mobile text NOT NULL UNIQUE,
 address text NOT NULL DEFAULT '',
 pincode text NOT NULL DEFAULT '',
 archived_at timestamptz,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.customers TO authenticated;
GRANT ALL ON public.customers TO service_role;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Master Admin can read customer contacts" ON public.customers FOR SELECT TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));
CREATE INDEX customers_archived_at_idx ON public.customers (archived_at, created_at DESC);
ALTER TABLE public.pickup_requests ADD COLUMN customer_id uuid REFERENCES public.customers(id);
CREATE INDEX pickup_requests_customer_id_idx ON public.pickup_requests (customer_id, created_at DESC);
INSERT INTO public.customers (name, mobile, address, pincode)
 SELECT DISTINCT ON (mobile) name, mobile, address, pincode FROM public.pickup_requests ORDER BY mobile, created_at DESC;
UPDATE public.pickup_requests p SET customer_id = c.id FROM public.customers c WHERE p.mobile = c.mobile;
CREATE FUNCTION public.link_pickup_customer() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
 IF NEW.customer_id IS NULL THEN
   INSERT INTO public.customers (name, mobile, address, pincode) VALUES (NEW.name, NEW.mobile, NEW.address, NEW.pincode)
   ON CONFLICT (mobile) DO NOTHING;
   SELECT id INTO NEW.customer_id FROM public.customers WHERE mobile = NEW.mobile;
 END IF;
 RETURN NEW;
END;
$$;
CREATE TRIGGER pickup_customer_link BEFORE INSERT ON public.pickup_requests FOR EACH ROW EXECUTE FUNCTION public.link_pickup_customer();