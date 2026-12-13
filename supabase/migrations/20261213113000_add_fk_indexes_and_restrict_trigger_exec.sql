-- Stage 1 database hardening: cover foreign keys and remove direct execution
-- grants from trigger-only SECURITY DEFINER functions.
-- Apply only after review and staging validation; never run against production
-- as part of this repository commit.

create index if not exists contributions_validated_by_idx
  on public.contributions(validated_by);
create index if not exists join_requests_decision_by_idx
  on public.join_requests(decision_by);
create index if not exists tontine_announcements_author_id_idx
  on public.tontine_announcements(author_id);
create index if not exists tontine_claims_assigned_to_idx
  on public.tontine_claims(assigned_to);
create index if not exists tontine_exchange_rate_history_changed_by_idx
  on public.tontine_exchange_rate_history(changed_by);
create index if not exists tontine_exchange_rate_history_tontine_id_idx
  on public.tontine_exchange_rate_history(tontine_id);
create index if not exists tontine_rotation_turns_paid_by_idx
  on public.tontine_rotation_turns(paid_by);
create index if not exists tontine_rotation_turns_user_id_idx
  on public.tontine_rotation_turns(user_id);
create index if not exists tontine_rotations_current_turn_id_idx
  on public.tontine_rotations(current_turn_id);
create index if not exists tontine_rotations_started_by_idx
  on public.tontine_rotations(started_by);
create index if not exists tontines_creator_id_idx
  on public.tontines(creator_id);
create index if not exists tontines_exchange_rate_updated_by_idx
  on public.tontines(exchange_rate_updated_by);
create index if not exists transactions_actor_id_idx
  on public.transactions(actor_id);
create index if not exists platform_admin_audit_log_actor_id_idx
  on private.platform_admin_audit_log(actor_id);
create index if not exists platform_super_admins_granted_by_idx
  on private.platform_super_admins(granted_by);

-- Trigger functions are invoked by PostgreSQL triggers, not by client RPC.
-- Remove the default PUBLIC execute grants (and explicit client roles) so
-- these SECURITY DEFINER entry points cannot be called as ordinary functions.
revoke all on function private.accept_join_request() from public, anon, authenticated;
revoke all on function private.add_creator_as_president() from public, anon, authenticated;
revoke all on function private.capture_tontine_exchange_rate() from public, anon, authenticated;
revoke all on function private.guard_contribution_update() from public, anon, authenticated;
revoke all on function private.guard_join_request_update() from public, anon, authenticated;
revoke all on function private.guard_notification_update() from public, anon, authenticated;
revoke all on function private.guard_profile_update() from public, anon, authenticated;
revoke all on function private.guard_rotation_contribution() from public, anon, authenticated;
revoke all on function private.guard_rotation_membership_change() from public, anon, authenticated;
revoke all on function private.guard_rotation_tontine_terms() from public, anon, authenticated;
revoke all on function private.guard_tontine_claim_update() from public, anon, authenticated;
revoke all on function private.guard_tontine_update() from public, anon, authenticated;
revoke all on function private.notify_contribution_validation() from public, anon, authenticated;
revoke all on function private.notify_join_request_created() from public, anon, authenticated;
revoke all on function private.notify_join_request_decision() from public, anon, authenticated;
revoke all on function private.notify_new_contribution() from public, anon, authenticated;
revoke all on function private.notify_rotation_turn_status() from public, anon, authenticated;
revoke all on function private.notify_tontine_claim_event() from public, anon, authenticated;
revoke all on function private.record_confirmed_contribution() from public, anon, authenticated;
revoke all on function private.set_updated_at() from public, anon, authenticated;
