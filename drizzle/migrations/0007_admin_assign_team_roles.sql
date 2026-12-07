CREATE OR REPLACE FUNCTION public.dsx_user_set_role(p_token text, p_actor_id uuid, p_id uuid, p_role text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE v_current_role text; v_status text;
BEGIN
  PERFORM private.assert_token(p_token);
  PERFORM pg_advisory_xact_lock(6102026, 1);
  IF NOT EXISTS (
    SELECT 1 FROM public.app_users u JOIN public.app_user_roles r ON r.user_id = u.id
    WHERE u.id = p_actor_id AND u.status = 'approved' AND r.role = 'Admin'
  ) THEN RAISE EXCEPTION 'Only approved Admins can change roles' USING ERRCODE = '42501'; END IF;
  IF p_role IS NULL OR p_role NOT IN ('Sales Agent', 'Vendor', 'Admin') THEN
    RAISE EXCEPTION 'Unknown role';
  END IF;
  IF p_actor_id = p_id THEN RAISE EXCEPTION 'You cannot change your own role'; END IF;
  SELECT r.role, u.status INTO v_current_role, v_status
  FROM public.app_users u JOIN public.app_user_roles r ON r.user_id = u.id
  WHERE u.id = p_id FOR UPDATE OF u, r;
  IF NOT FOUND THEN RAISE EXCEPTION 'Account not found'; END IF;
  IF p_role = 'Admin' AND v_status <> 'approved' THEN
    RAISE EXCEPTION 'Approve this account before making it an Admin';
  END IF;
  IF v_current_role = 'Admin' AND p_role <> 'Admin' AND NOT EXISTS (
    SELECT 1 FROM public.app_users u JOIN public.app_user_roles r ON r.user_id = u.id
    WHERE u.id <> p_id AND u.status = 'approved' AND r.role = 'Admin'
  ) THEN RAISE EXCEPTION 'At least one approved Admin must remain'; END IF;
  UPDATE public.app_user_roles SET role = p_role WHERE user_id = p_id;
  UPDATE public.app_users SET updated_at = now() WHERE id = p_id;
  RETURN private.user_json(p_id);
END;
$$;
REVOKE ALL ON FUNCTION public.dsx_user_set_role(text, uuid, uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.dsx_user_set_role(text, uuid, uuid, text) TO anon, authenticated, service_role;