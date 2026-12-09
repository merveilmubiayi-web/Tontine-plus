-- Tighten browser-role table privileges and add a read-only MFA-gated platform overview.
REVOKE TRUNCATE, REFERENCES, TRIGGER ON ALL TABLES IN SCHEMA public FROM anon, authenticated;

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE TRUNCATE, REFERENCES, TRIGGER ON TABLES FROM anon, authenticated;

CREATE TABLE IF NOT EXISTS private.platform_admin_audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  event_type text NOT NULL CHECK (char_length(event_type) BETWEEN 1 AND 100),
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE private.platform_admin_audit_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE private.platform_admin_audit_log FORCE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE private.platform_admin_audit_log FROM PUBLIC, anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION private.get_platform_admin_overview()
RETURNS jsonb LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  v_actor uuid := (SELECT auth.uid());
  v_result jsonb;
BEGIN
  IF v_actor IS NULL OR NOT private.is_non_anonymous_user()
     OR NOT private.is_platform_super_admin() THEN
    RAISE EXCEPTION 'Accès Super Administrateur requis' USING ERRCODE = '42501';
  END IF;

  INSERT INTO private.platform_admin_audit_log(actor_id, event_type, metadata)
  VALUES (v_actor, 'platform_overview_viewed', jsonb_build_object('aal', auth.jwt() ->> 'aal'));

  SELECT jsonb_build_object(
    'generated_at', now(),
    'users_total', (SELECT count(*) FROM public.profiles),
    'tontines_total', (SELECT count(*) FROM public.tontines),
    'tontines_active', (SELECT count(*) FROM public.tontines WHERE status = 'active'),
    'members_active', (SELECT count(*) FROM public.tontine_members WHERE status = 'active'),
    'contributions_total', (SELECT count(*) FROM public.contributions),
    'contributions_confirmed', (SELECT count(*) FROM public.contributions WHERE status = 'confirmed'),
    'contributions_pending', (SELECT count(*) FROM public.contributions WHERE status IN ('declared', 'pending')),
    'contributions_rejected', (SELECT count(*) FROM public.contributions WHERE status = 'rejected'),
    'contributions_late', (SELECT count(*) FROM public.contributions WHERE status = 'late'),
    'confirmed_volume_cdf_equivalent', (SELECT coalesce(sum(amount_cdf_equivalent), 0) FROM public.contributions WHERE status = 'confirmed'),
    'join_requests_pending', (SELECT count(*) FROM public.join_requests WHERE status = 'pending'),
    'claims_open', (SELECT count(*) FROM public.tontine_claims WHERE status IN ('open', 'in_review')),
    'rotations_active', (SELECT count(*) FROM public.tontine_rotations WHERE status IN ('active', 'paused')),
    'announcements_total', (SELECT count(*) FROM public.tontine_announcements),
    'transactions_total', (SELECT count(*) FROM public.transactions),
    'recent_admin_events', coalesce((
      SELECT jsonb_agg(jsonb_build_object('event_type', e.event_type, 'created_at', e.created_at) ORDER BY e.created_at DESC)
      FROM (SELECT event_type, created_at FROM private.platform_admin_audit_log ORDER BY created_at DESC LIMIT 8) e
    ), '[]'::jsonb)
  ) INTO v_result;
  RETURN v_result;
END;
$$;
REVOKE ALL ON FUNCTION private.get_platform_admin_overview() FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA private TO authenticated;
GRANT EXECUTE ON FUNCTION private.get_platform_admin_overview() TO authenticated;

CREATE OR REPLACE FUNCTION public.get_platform_admin_overview()
RETURNS jsonb LANGUAGE sql VOLATILE SECURITY INVOKER SET search_path = ''
AS $$ SELECT private.get_platform_admin_overview(); $$;
REVOKE ALL ON FUNCTION public.get_platform_admin_overview() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_platform_admin_overview() TO authenticated;
COMMENT ON FUNCTION public.get_platform_admin_overview() IS
  'Read-only aggregate platform overview. Requires allowlisted platform admin identity and AAL2; logs each view.';
