CREATE TABLE public.app_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  full_name text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected','suspended')),
  password_hash text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.app_users TO service_role;
ALTER TABLE public.app_users ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.app_user_roles (
  user_id uuid PRIMARY KEY REFERENCES public.app_users(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('Sales Agent','Vendor','Admin'))
);
GRANT ALL ON public.app_user_roles TO service_role;
ALTER TABLE public.app_user_roles ENABLE ROW LEVEL SECURITY;

WITH a AS (
  INSERT INTO public.app_users (email, full_name, status) VALUES ('admin@dxsprintingorders.com', 'Admin', 'approved') RETURNING id
) INSERT INTO public.app_user_roles (user_id, role) SELECT id, 'Admin' FROM a;

ALTER TABLE public.orders ADD COLUMN created_by_id uuid;
ALTER TABLE public.orders ADD COLUMN created_by_name text NOT NULL DEFAULT '';
ALTER TABLE public.orders ADD COLUMN updated_by_name text NOT NULL DEFAULT '';

CREATE OR REPLACE FUNCTION private.user_json(p_id uuid) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT jsonb_build_object('id', u.id, 'email', u.email, 'full_name', u.full_name,
    'role', r.role, 'status', u.status, 'created_at', u.created_at)
  FROM public.app_users u JOIN public.app_user_roles r ON r.user_id = u.id WHERE u.id = p_id
$$;
REVOKE ALL ON FUNCTION private.user_json(uuid) FROM PUBLIC;

CREATE OR REPLACE FUNCTION public.dsx_user_signup(p_token text, p_email text, p_name text, p_password text, p_role text) RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
DECLARE v_id uuid; v_email text := lower(trim(p_email));
BEGIN PERFORM private.assert_token(p_token);
  IF p_role NOT IN ('Sales Agent','Vendor') THEN RAISE EXCEPTION 'Role not allowed'; END IF;
  IF length(coalesce(p_password,'')) < 8 THEN RAISE EXCEPTION 'Password too short'; END IF;
  IF v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' THEN RAISE EXCEPTION 'Invalid email'; END IF;
  IF EXISTS (SELECT 1 FROM public.app_users WHERE email = v_email) THEN RETURN 'exists'; END IF;
  INSERT INTO public.app_users (email, full_name, status, password_hash)
    VALUES (v_email, left(trim(p_name), 100), 'pending', extensions.crypt(p_password, extensions.gen_salt('bf', 10)))
    RETURNING id INTO v_id;
  INSERT INTO public.app_user_roles (user_id, role) VALUES (v_id, p_role);
  RETURN 'ok';
END $$;

CREATE OR REPLACE FUNCTION public.dsx_user_login(p_token text, p_email text, p_password text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
DECLARE u public.app_users;
BEGIN PERFORM private.assert_token(p_token);
  SELECT * INTO u FROM public.app_users WHERE email = lower(trim(p_email));
  IF NOT FOUND THEN RETURN NULL; END IF;
  RETURN jsonb_build_object('user', private.user_json(u.id), 'has_password', u.password_hash IS NOT NULL,
    'password_ok', u.password_hash IS NOT NULL AND u.password_hash = extensions.crypt(p_password, u.password_hash));
END $$;

CREATE OR REPLACE FUNCTION public.dsx_user_check_password(p_token text, p_id uuid, p_password text) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
BEGIN PERFORM private.assert_token(p_token);
  RETURN EXISTS (SELECT 1 FROM public.app_users WHERE id = p_id AND password_hash IS NOT NULL
    AND password_hash = extensions.crypt(p_password, password_hash));
END $$;

CREATE OR REPLACE FUNCTION public.dsx_user_get(p_token text, p_id uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN PERFORM private.assert_token(p_token); RETURN private.user_json(p_id); END $$;

CREATE OR REPLACE FUNCTION public.dsx_user_list(p_token text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN PERFORM private.assert_token(p_token);
  RETURN coalesce((SELECT jsonb_agg(private.user_json(u.id) ORDER BY u.created_at DESC) FROM public.app_users u), '[]'::jsonb);
END $$;

CREATE OR REPLACE FUNCTION public.dsx_user_set_status(p_token text, p_id uuid, p_status text) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN PERFORM private.assert_token(p_token);
  IF p_status NOT IN ('approved','rejected','suspended') THEN RAISE EXCEPTION 'Unknown status'; END IF;
  UPDATE public.app_users u SET status = p_status, updated_at = now() WHERE u.id = p_id
    AND EXISTS (SELECT 1 FROM public.app_user_roles r WHERE r.user_id = u.id AND r.role <> 'Admin');
  RETURN FOUND;
END $$;

CREATE OR REPLACE FUNCTION public.dsx_user_delete(p_token text, p_id uuid) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN PERFORM private.assert_token(p_token);
  DELETE FROM public.app_users u WHERE u.id = p_id AND u.status = 'rejected'
    AND EXISTS (SELECT 1 FROM public.app_user_roles r WHERE r.user_id = u.id AND r.role <> 'Admin');
  RETURN FOUND;
END $$;

CREATE OR REPLACE FUNCTION public.dsx_user_set_password(p_token text, p_id uuid, p_password text) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
BEGIN PERFORM private.assert_token(p_token);
  IF length(coalesce(p_password,'')) < 8 THEN RAISE EXCEPTION 'Password too short'; END IF;
  UPDATE public.app_users SET password_hash = extensions.crypt(p_password, extensions.gen_salt('bf', 10)), updated_at = now() WHERE id = p_id;
  RETURN FOUND;
END $$;

CREATE OR REPLACE FUNCTION public.dsx_user_set_name(p_token text, p_id uuid, p_name text) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN PERFORM private.assert_token(p_token);
  UPDATE public.app_users SET full_name = left(trim(p_name), 100), updated_at = now() WHERE id = p_id;
  RETURN FOUND;
END $$;

CREATE OR REPLACE FUNCTION public.dsx_create_order_by(p_token text, p_role text, p_items jsonb, p_user_id uuid, p_user_name text) RETURNS public.orders
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE r public.orders;
BEGIN PERFORM private.assert_token(p_token);
  INSERT INTO public.orders (created_by_role, items, created_by_id, created_by_name, updated_by_name)
    VALUES (p_role, p_items, p_user_id, p_user_name, p_user_name) RETURNING * INTO r;
  RETURN r; END $$;

CREATE OR REPLACE FUNCTION public.dsx_update_order(p_token text, p_id uuid, p_patch jsonb) RETURNS public.orders
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE cur public.orders; n public.orders;
BEGIN
  PERFORM private.assert_token(p_token);
  SELECT * INTO cur FROM public.orders WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Order not found'; END IF;
  n := jsonb_populate_record(cur, p_patch - 'id' - 'order_no' - 'created_at' - 'updated_at' - 'created_by_role' - 'created_by_id' - 'created_by_name');
  UPDATE public.orders SET
    customer_name = n.customer_name, email = n.email, phone = n.phone,
    delivery_address = n.delivery_address, product_type = n.product_type, fabric = n.fabric,
    color = n.color, sizes = n.sizes, mockup_url = n.mockup_url, print_files_url = n.print_files_url,
    tracking_number = n.tracking_number, stage = n.stage, sales_notes = n.sales_notes,
    designer_notes = n.designer_notes, vendor_notes = n.vendor_notes, items = n.items,
    mockup_files = n.mockup_files, print_files = n.print_files, sales_agent_name = n.sales_agent_name,
    shipping_company = n.shipping_company, dispatch_date = n.dispatch_date,
    updated_by_name = n.updated_by_name
  WHERE id = p_id RETURNING * INTO n;
  RETURN n;
END $$;

REVOKE ALL ON FUNCTION public.dsx_user_signup(text,text,text,text,text), public.dsx_user_login(text,text,text),
  public.dsx_user_check_password(text,uuid,text), public.dsx_user_get(text,uuid), public.dsx_user_list(text),
  public.dsx_user_set_status(text,uuid,text), public.dsx_user_delete(text,uuid), public.dsx_user_set_password(text,uuid,text),
  public.dsx_user_set_name(text,uuid,text), public.dsx_create_order_by(text,text,jsonb,uuid,text) FROM PUBLIC, authenticated;
GRANT EXECUTE ON FUNCTION public.dsx_user_signup(text,text,text,text,text), public.dsx_user_login(text,text,text),
  public.dsx_user_check_password(text,uuid,text), public.dsx_user_get(text,uuid), public.dsx_user_list(text),
  public.dsx_user_set_status(text,uuid,text), public.dsx_user_delete(text,uuid), public.dsx_user_set_password(text,uuid,text),
  public.dsx_user_set_name(text,uuid,text), public.dsx_create_order_by(text,text,jsonb,uuid,text) TO anon, service_role;