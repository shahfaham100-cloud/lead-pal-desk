ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS shipping_type text NOT NULL DEFAULT 'Standard Shipping';
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS updated_by_role text NOT NULL DEFAULT '';

CREATE OR REPLACE FUNCTION public.dsx_create_order_by(p_token text, p_role text, p_items jsonb, p_user_id uuid, p_user_name text)
 RETURNS orders
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE r public.orders;
BEGIN PERFORM private.assert_token(p_token);
  INSERT INTO public.orders (created_by_role, items, created_by_id, created_by_name, updated_by_name, updated_by_role)
    VALUES (p_role, p_items, p_user_id, p_user_name, p_user_name, p_role) RETURNING * INTO r;
  RETURN r; END $function$;

CREATE OR REPLACE FUNCTION public.dsx_update_order(p_token text, p_id uuid, p_patch jsonb)
 RETURNS orders
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
    shipping_type = n.shipping_type,
    updated_by_name = n.updated_by_name, updated_by_role = n.updated_by_role
  WHERE id = p_id RETURNING * INTO n;
  RETURN n;
END $function$;

CREATE OR REPLACE FUNCTION public.dsx_user_delete(p_token text, p_id uuid)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN PERFORM private.assert_token(p_token);
  DELETE FROM public.app_users u WHERE u.id = p_id AND u.status IN ('rejected', 'suspended')
    AND EXISTS (SELECT 1 FROM public.app_user_roles r WHERE r.user_id = u.id AND r.role <> 'Admin');
  RETURN FOUND;
END $function$;