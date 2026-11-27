-- Self-service account deletion (App Store 5.1.1(v), Google Play account
-- deletion policy). The caller confirms with their password. Their name,
-- email and password are erased at once, the account is closed and every
-- session is revoked. Visit records belong to the health programme and are
-- kept, linked to the anonymised account. Administrators cannot delete
-- themselves, so the system always keeps an administrator.
set search_path = public, extensions, pg_temp;

create function account_delete_self(p_password text) returns void
language plpgsql volatile security definer set search_path = public, extensions, pg_temp as $$
declare
  v_user uuid := app_current_user_id();
  v_hash text;
  v_role text;
begin
  if v_user is null then
    raise exception 'not_signed_in' using errcode = '42501';
  end if;
  select password_hash, role into v_hash, v_role from users where id = v_user and is_active;
  if v_hash is null or crypt(coalesce(p_password, ''), v_hash) <> v_hash then
    raise exception 'wrong_password' using errcode = '28P01';
  end if;
  if v_role = 'admin' then
    raise exception 'admin_cannot_self_delete' using errcode = '42501';
  end if;

  update users
     set email = 'deleted-' || id::text || '@deleted.invalid',
         full_name = 'Deleted user',
         password_hash = crypt(encode(gen_random_bytes(32), 'hex'), gen_salt('bf')),
         is_active = false
   where id = v_user;
  delete from sessions where user_id = v_user;
  insert into audit_events (actor_id, action, entity_type, entity_id, detail)
  values (v_user, 'account.deleted_by_user', 'user', v_user::text, '{}'::jsonb);
end
$$;

revoke all on function account_delete_self(text) from public;
grant execute on function account_delete_self(text) to asha_app;
