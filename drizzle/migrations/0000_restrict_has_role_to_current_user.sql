CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE auth.uid() IS NOT NULL
      AND _user_id = auth.uid()
      AND user_id = auth.uid()
      AND role = _role
  )
$function$;

-- Regression tests exercise the actual function and leave claims unchanged.
DO $test$
DECLARE
  role_record record;
  previous_claims text := current_setting('request.jwt.claims', true);
  previous_subject text := current_setting('request.jwt.claim.sub', true);
BEGIN
  FOR role_record IN SELECT user_id, role FROM public.user_roles LOOP
    PERFORM set_config('request.jwt.claim.sub', role_record.user_id::text, true);
    PERFORM set_config('request.jwt.claims', jsonb_build_object('sub', role_record.user_id, 'role', 'authenticated')::text, true);
    IF public.has_role(role_record.user_id, role_record.role) IS DISTINCT FROM true THEN
      RAISE EXCEPTION 'Regression: own role check failed';
    END IF;

    PERFORM set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000000', true);
    PERFORM set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000000","role":"authenticated"}', true);
    IF public.has_role(role_record.user_id, role_record.role) IS DISTINCT FROM false THEN
      RAISE EXCEPTION 'Regression: another account role was disclosed';
    END IF;

    PERFORM set_config('request.jwt.claim.sub', '', true);
    PERFORM set_config('request.jwt.claims', '{"role":"anon"}', true);
    IF public.has_role(role_record.user_id, role_record.role) IS DISTINCT FROM false THEN
      RAISE EXCEPTION 'Regression: unsigned role lookup succeeded';
    END IF;
  END LOOP;
  PERFORM set_config('request.jwt.claim.sub', coalesce(previous_subject, ''), true);
  PERFORM set_config('request.jwt.claims', coalesce(previous_claims, ''), true);
END
$test$;