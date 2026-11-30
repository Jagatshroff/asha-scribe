-- Clerk as the identity provider (migration plan A).
--
-- Clerk authenticates people. The app server verifies the Clerk session
-- (signature, expiry, revocation) with @clerk/nextjs, then asks the database
-- for a session row keyed by SHA-256('clerk:' || session id). Row level
-- security is unchanged: app_current_user_id() still resolves identity from
-- the sessions table, and roles and supervisor assignments still live here,
-- never in client-supplied claims.
--
-- Trust boundary change: before, the database accepted only tokens the app
-- could not forge. Now the app server asserts "Clerk verified this user".
-- A compromise of the app server (or of the asha_app password) can therefore
-- act as any linked user. Roles still cannot be raised from the app role.
set search_path = public, extensions, pg_temp;

alter table users add column clerk_user_id text unique
  check (clerk_user_id is null or clerk_user_id ~ '^user_[A-Za-z0-9]{10,64}$');

-- Fast path, every request: is there a live session row for this hash?
create function auth_clerk_resume(p_session_hash bytea) returns boolean
language sql stable security definer set search_path = public, extensions, pg_temp as $$
  select exists (
    select 1 from sessions s join users u on u.id = s.user_id
     where s.token_hash = p_session_hash and s.expires_at > now() and u.is_active
  )
$$;

-- First request of a Clerk session: link (or provision) the user and open a
-- session row. Returns the user id, or null when the account is inactive,
-- deleted, or unknown and provisioning is off.
create function auth_clerk_link(
  p_clerk_user_id text, p_email text, p_full_name text,
  p_session_hash bytea, p_ttl_hours integer, p_allow_create boolean
) returns uuid
language plpgsql volatile security definer set search_path = public, extensions, pg_temp as $$
declare
  v_email text := lower(btrim(p_email));
  v_id uuid;
  v_active boolean;
  v_linked boolean := false;
begin
  if p_clerk_user_id is null or p_session_hash is null or p_ttl_hours not between 1 and 168 then
    raise exception 'invalid_arguments' using errcode = '22023';
  end if;

  select id, is_active into v_id, v_active from users where clerk_user_id = p_clerk_user_id;

  if v_id is null and v_email is not null then
    -- Existing (imported) account with the same Clerk-verified email.
    update users set clerk_user_id = p_clerk_user_id
     where email = v_email and clerk_user_id is null and email not like 'deleted-%@deleted.invalid'
     returning id, is_active into v_id, v_active;
    v_linked := v_id is not null;
  end if;

  if v_id is null then
    if not p_allow_create or v_email is null then
      return null;
    end if;
    -- New self-registered account: always an ASHA worker. The password hash
    -- is a random value nobody knows; Clerk holds the real credential.
    insert into users (email, full_name, password_hash, role, clerk_user_id)
    values (v_email, coalesce(nullif(btrim(p_full_name), ''), split_part(v_email, '@', 1)),
            crypt(encode(gen_random_bytes(32), 'hex'), gen_salt('bf')), 'asha_worker', p_clerk_user_id)
    returning id, is_active into v_id, v_active;
    insert into audit_events (actor_id, action, entity_type, entity_id)
    values (v_id, 'user.registered', 'user', v_id::text);
  end if;

  if not v_active then
    return null;
  end if;

  insert into sessions (token_hash, user_id, expires_at)
  values (p_session_hash, v_id, now() + make_interval(hours => p_ttl_hours))
  on conflict (token_hash) do update set expires_at = excluded.expires_at
    where sessions.user_id = excluded.user_id;

  insert into audit_events (actor_id, action, entity_type, entity_id)
  values (v_id, case when v_linked then 'auth.clerk_linked' else 'auth.login' end, 'user', v_id::text);
  return v_id;
end
$$;

-- Account deletion for Clerk users. Same effect as account_delete_self, but
-- the password check is replaced by Clerk reverification on the server.
create function account_delete_clerk() returns text
language plpgsql volatile security definer set search_path = public, extensions, pg_temp as $$
declare
  v_user uuid := app_current_user_id();
  v_role text;
  v_clerk text;
begin
  if v_user is null then
    raise exception 'not_signed_in' using errcode = '42501';
  end if;
  select role, clerk_user_id into v_role, v_clerk from users where id = v_user;
  if v_role = 'admin' then
    raise exception 'admin_cannot_self_delete' using errcode = '42501';
  end if;
  update users
     set email = 'deleted-' || id::text || '@deleted.invalid',
         full_name = 'Deleted user',
         password_hash = crypt(encode(gen_random_bytes(32), 'hex'), gen_salt('bf')),
         clerk_user_id = null,
         is_active = false
   where id = v_user;
  delete from sessions where user_id = v_user;
  insert into audit_events (actor_id, action, entity_type, entity_id, detail)
  values (v_user, 'account.deleted_by_user', 'user', v_user::text, '{"via":"clerk"}'::jsonb);
  return v_clerk;
end
$$;

grant select (clerk_user_id) on users to asha_app;
revoke all on function auth_clerk_resume(bytea), auth_clerk_link(text, text, text, bytea, integer, boolean), account_delete_clerk() from public;
grant execute on function auth_clerk_resume(bytea), auth_clerk_link(text, text, text, bytea, integer, boolean), account_delete_clerk() to asha_app;
