-- ASHA Scribe schema, row level security and auth functions.
-- Runs as role asha_owner. asha_owner owns every object and has BYPASSRLS so the
-- SECURITY DEFINER functions below can do narrow, audited lookups. The runtime
-- role asha_app has no BYPASSRLS and gets only the privileges granted at the end.

set search_path = public, extensions, pg_temp;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table users (
  id                 uuid primary key default gen_random_uuid(),
  email              text not null
                     check (email = lower(btrim(email))
                            and length(email) between 3 and 254
                            and position('@' in email) > 1),
  full_name          text not null check (length(btrim(full_name)) between 1 and 120),
  password_hash      text not null,
  role               text not null default 'asha_worker'
                     check (role in ('asha_worker', 'supervisor', 'admin')),
  preferred_language text not null default 'en-IN'
                     check (preferred_language in ('en-IN', 'hi-IN', 'kn-IN')),
  is_active          boolean not null default true,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);
create unique index users_email_key on users (email);

create table sessions (
  token_hash  bytea primary key check (octet_length(token_hash) = 32),
  user_id     uuid not null references users (id) on delete cascade,
  expires_at  timestamptz not null,
  created_at  timestamptz not null default now()
);
create index sessions_user_idx on sessions (user_id);

create table supervisor_assignments (
  supervisor_id uuid not null references users (id) on delete cascade,
  worker_id     uuid not null references users (id) on delete cascade,
  created_at    timestamptz not null default now(),
  primary key (supervisor_id, worker_id),
  check (supervisor_id <> worker_id)
);
create index supervisor_assignments_worker_idx on supervisor_assignments (worker_id);

create table visits (
  id                  uuid primary key default gen_random_uuid(),
  worker_id           uuid not null references users (id) on delete cascade,
  client_request_id   uuid not null,
  patient_name        text not null check (length(btrim(patient_name)) between 1 and 120),
  visit_date          date not null,
  visit_type          text not null
                      check (visit_type in ('antenatal', 'postnatal', 'child_health',
                                            'immunisation', 'general', 'other')),
  notes               text not null default '' check (length(notes) <= 5000),
  reported_facts      jsonb not null default '[]'::jsonb
                      check (jsonb_typeof(reported_facts) = 'array'),
  original_transcript text not null default '' check (length(original_transcript) <= 10000),
  transcript_language text not null check (transcript_language in ('en-IN', 'hi-IN', 'kn-IN')),
  input_method        text not null check (input_method in ('voice', 'text')),
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  -- A retried save carries the same client_request_id and is ignored.
  unique (worker_id, client_request_id),
  -- Lets follow_ups prove its worker matches the visit's worker.
  unique (id, worker_id)
);
create index visits_worker_date_idx on visits (worker_id, visit_date desc);

create table follow_ups (
  id           uuid primary key default gen_random_uuid(),
  visit_id     uuid not null,
  worker_id    uuid not null,
  action       text not null check (length(btrim(action)) between 1 and 300),
  due_date     date,
  status       text not null default 'pending' check (status in ('pending', 'completed')),
  completed_at timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  check ((status = 'completed') = (completed_at is not null)),
  foreign key (visit_id, worker_id) references visits (id, worker_id) on delete cascade
);
create unique index follow_ups_visit_action_key on follow_ups (visit_id, lower(btrim(action)));
create index follow_ups_worker_status_idx on follow_ups (worker_id, status, due_date);

-- Audit rows hold ids and action names only, never patient details.
create table audit_events (
  id          bigint generated always as identity primary key,
  actor_id    uuid,
  action      text not null,
  entity_type text not null,
  entity_id   text,
  detail      jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now()
);
create index audit_events_created_idx on audit_events (created_at desc);

-- ---------------------------------------------------------------------------
-- Identity helpers. The current user comes from a valid, unexpired session
-- token that the server puts in the transaction-local setting app.session.
-- The app cannot name a user id directly, so a code bug cannot impersonate.
-- ---------------------------------------------------------------------------

create function app_current_user_id() returns uuid
language sql stable security definer set search_path = public, extensions, pg_temp as $$
  select s.user_id
  from sessions s
  join users u on u.id = s.user_id
  where s.token_hash = decode(nullif(current_setting('app.session', true), ''), 'hex')
    and s.expires_at > now()
    and u.is_active
$$;

create function app_current_role() returns text
language sql stable security definer set search_path = public, extensions, pg_temp as $$
  select u.role from users u where u.id = app_current_user_id()
$$;

create function app_is_supervisor_of(p_worker uuid) returns boolean
language sql stable security definer set search_path = public, extensions, pg_temp as $$
  select exists (
    select 1
    from supervisor_assignments sa
    join users s on s.id = sa.supervisor_id
    where sa.supervisor_id = app_current_user_id()
      and sa.worker_id = p_worker
      and s.role = 'supervisor'
      and s.is_active
  )
$$;

-- ---------------------------------------------------------------------------
-- Auth functions. Passwords are hashed and checked inside the database with
-- bcrypt, so asha_app never reads a password hash.
-- ---------------------------------------------------------------------------

-- Self sign-up always creates an ASHA worker. No caller can choose a role here.
create function auth_register(p_email text, p_full_name text, p_password text, p_language text)
returns uuid
language plpgsql volatile security definer set search_path = public, extensions, pg_temp as $$
declare
  v_id uuid;
begin
  if p_password is null or length(p_password) < 10 or length(p_password) > 128 then
    raise exception 'password_invalid' using errcode = '22023';
  end if;
  insert into users (email, full_name, password_hash, role, preferred_language)
  values (lower(btrim(p_email)), btrim(p_full_name),
          crypt(p_password, gen_salt('bf', 12)), 'asha_worker', p_language)
  returning id into v_id;
  insert into audit_events (actor_id, action, entity_type, entity_id)
  values (v_id, 'user.registered', 'user', v_id::text);
  return v_id;
exception
  when unique_violation then
    raise exception 'email_taken' using errcode = '23505';
end
$$;

-- Verifies the password and creates a session in one step. Returns null when
-- the credentials are wrong, so the caller cannot tell a wrong email from a
-- wrong password.
create function auth_login(p_email text, p_password text, p_token_hash bytea, p_ttl_hours integer)
returns uuid
language plpgsql volatile security definer set search_path = public, extensions, pg_temp as $$
declare
  v_user users%rowtype;
begin
  if p_ttl_hours is null or p_ttl_hours < 1 or p_ttl_hours > 168 then
    raise exception 'ttl_invalid' using errcode = '22023';
  end if;
  select * into v_user from users where email = lower(btrim(p_email));
  if not found or not v_user.is_active
     or v_user.password_hash <> crypt(p_password, v_user.password_hash) then
    -- Spend the same bcrypt cost on a miss to keep timing uniform.
    if not found then
      perform crypt(p_password, gen_salt('bf', 12));
    end if;
    insert into audit_events (actor_id, action, entity_type, detail)
    values (case when found then v_user.id end, 'auth.login_failed', 'user', '{}'::jsonb);
    return null;
  end if;
  delete from sessions where user_id = v_user.id and expires_at <= now();
  insert into sessions (token_hash, user_id, expires_at)
  values (p_token_hash, v_user.id, now() + make_interval(hours => p_ttl_hours));
  insert into audit_events (actor_id, action, entity_type, entity_id)
  values (v_user.id, 'auth.login', 'user', v_user.id::text);
  return v_user.id;
end
$$;

create function auth_logout(p_token_hash bytea) returns void
language sql volatile security definer set search_path = public, extensions, pg_temp as $$
  delete from sessions where token_hash = p_token_hash
$$;

-- ---------------------------------------------------------------------------
-- Admin functions. Each checks the caller's role inside the database and
-- refuses to act on the caller's own account.
-- ---------------------------------------------------------------------------

create function admin_require() returns uuid
language plpgsql stable security definer set search_path = public, extensions, pg_temp as $$
declare
  v_actor uuid := app_current_user_id();
begin
  if v_actor is null or app_current_role() is distinct from 'admin' then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  return v_actor;
end
$$;

create function admin_set_user_role(p_target uuid, p_role text) returns void
language plpgsql volatile security definer set search_path = public, extensions, pg_temp as $$
declare
  v_actor uuid := admin_require();
  v_old text;
begin
  if p_target = v_actor then
    raise exception 'cannot_change_own_role' using errcode = '42501';
  end if;
  if p_role not in ('asha_worker', 'supervisor', 'admin') then
    raise exception 'role_invalid' using errcode = '22023';
  end if;
  select role into v_old from users where id = p_target for update;
  if not found then
    raise exception 'user_not_found' using errcode = 'P0002';
  end if;
  update users set role = p_role, updated_at = now() where id = p_target;
  -- A role change ends the user's sessions and removes assignments that no
  -- longer fit the new role.
  delete from sessions where user_id = p_target;
  if p_role <> 'supervisor' then
    delete from supervisor_assignments where supervisor_id = p_target;
  end if;
  if p_role <> 'asha_worker' then
    delete from supervisor_assignments where worker_id = p_target;
  end if;
  insert into audit_events (actor_id, action, entity_type, entity_id, detail)
  values (v_actor, 'admin.role_changed', 'user', p_target::text,
          jsonb_build_object('from', v_old, 'to', p_role));
end
$$;

create function admin_set_user_active(p_target uuid, p_active boolean) returns void
language plpgsql volatile security definer set search_path = public, extensions, pg_temp as $$
declare
  v_actor uuid := admin_require();
begin
  if p_target = v_actor then
    raise exception 'cannot_change_own_status' using errcode = '42501';
  end if;
  update users set is_active = p_active, updated_at = now() where id = p_target;
  if not found then
    raise exception 'user_not_found' using errcode = 'P0002';
  end if;
  if not p_active then
    delete from sessions where user_id = p_target;
  end if;
  insert into audit_events (actor_id, action, entity_type, entity_id, detail)
  values (v_actor, case when p_active then 'admin.user_activated' else 'admin.user_deactivated' end,
          'user', p_target::text, '{}'::jsonb);
end
$$;

create function admin_assign_supervisor(p_supervisor uuid, p_worker uuid) returns void
language plpgsql volatile security definer set search_path = public, extensions, pg_temp as $$
declare
  v_actor uuid := admin_require();
begin
  if not exists (select 1 from users where id = p_supervisor and role = 'supervisor') then
    raise exception 'not_a_supervisor' using errcode = '22023';
  end if;
  if not exists (select 1 from users where id = p_worker and role = 'asha_worker') then
    raise exception 'not_a_worker' using errcode = '22023';
  end if;
  insert into supervisor_assignments (supervisor_id, worker_id)
  values (p_supervisor, p_worker)
  on conflict do nothing;
  insert into audit_events (actor_id, action, entity_type, entity_id, detail)
  values (v_actor, 'admin.assignment_added', 'assignment', p_worker::text,
          jsonb_build_object('supervisor_id', p_supervisor));
end
$$;

create function admin_unassign_supervisor(p_supervisor uuid, p_worker uuid) returns void
language plpgsql volatile security definer set search_path = public, extensions, pg_temp as $$
declare
  v_actor uuid := admin_require();
begin
  delete from supervisor_assignments
  where supervisor_id = p_supervisor and worker_id = p_worker;
  insert into audit_events (actor_id, action, entity_type, entity_id, detail)
  values (v_actor, 'admin.assignment_removed', 'assignment', p_worker::text,
          jsonb_build_object('supervisor_id', p_supervisor));
end
$$;

-- Admins see counts, not visit contents.
create function admin_system_stats()
returns table (workers bigint, supervisors bigint, admins bigint, inactive_users bigint,
               total_visits bigint, pending_follow_ups bigint, completed_follow_ups bigint)
language plpgsql stable security definer set search_path = public, extensions, pg_temp as $$
begin
  perform admin_require();
  return query
    select
      (select count(*) from users where role = 'asha_worker'),
      (select count(*) from users where role = 'supervisor'),
      (select count(*) from users where role = 'admin'),
      (select count(*) from users where not is_active),
      (select count(*) from visits),
      (select count(*) from follow_ups where status = 'pending'),
      (select count(*) from follow_ups where status = 'completed');
end
$$;

-- ---------------------------------------------------------------------------
-- Triggers: updated_at and audit logging that application code cannot skip.
-- ---------------------------------------------------------------------------

create function touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end
$$;

create trigger visits_touch before update on visits
  for each row execute function touch_updated_at();
create trigger follow_ups_touch before update on follow_ups
  for each row execute function touch_updated_at();

create function audit_row_change() returns trigger
language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare
  v_row record := case when tg_op = 'DELETE' then old else new end;
begin
  insert into audit_events (actor_id, action, entity_type, entity_id)
  values (app_current_user_id(), tg_table_name || '.' || lower(tg_op),
          tg_table_name, v_row.id::text);
  return null;
end
$$;

create trigger visits_audit after insert or update or delete on visits
  for each row execute function audit_row_change();
create trigger follow_ups_audit after insert or update or delete on follow_ups
  for each row execute function audit_row_change();

-- ---------------------------------------------------------------------------
-- Row level security. Enabled and forced on every table.
-- (select f()) makes Postgres evaluate the helper once per statement.
-- ---------------------------------------------------------------------------

alter table users                  enable row level security;
alter table users                  force  row level security;
alter table sessions               enable row level security;
alter table sessions               force  row level security;
alter table supervisor_assignments enable row level security;
alter table supervisor_assignments force  row level security;
alter table visits                 enable row level security;
alter table visits                 force  row level security;
alter table follow_ups             enable row level security;
alter table follow_ups             force  row level security;
alter table audit_events           enable row level security;
alter table audit_events           force  row level security;

-- users: yourself; a supervisor's assigned workers; everyone for an admin.
create policy users_select on users for select to asha_app using (
  id = (select app_current_user_id())
  or (select app_current_role()) = 'admin'
  or ((select app_current_role()) = 'supervisor' and app_is_supervisor_of(id))
);
-- Profile edits only. Column grants below stop role and is_active changes.
create policy users_update_self on users for update to asha_app
  using (id = (select app_current_user_id()))
  with check (id = (select app_current_user_id()));

-- sessions: no policies, so asha_app can read or write no rows directly.

create policy assignments_select on supervisor_assignments for select to asha_app using (
  supervisor_id = (select app_current_user_id())
  or worker_id = (select app_current_user_id())
  or (select app_current_role()) = 'admin'
);

-- visits: no admin policy. Admin access does not expose visit details.
create policy visits_select on visits for select to asha_app using (
  worker_id = (select app_current_user_id())
  or ((select app_current_role()) = 'supervisor' and app_is_supervisor_of(worker_id))
);
create policy visits_insert on visits for insert to asha_app with check (
  worker_id = (select app_current_user_id())
  and (select app_current_role()) = 'asha_worker'
);
create policy visits_update on visits for update to asha_app
  using (worker_id = (select app_current_user_id()) and (select app_current_role()) = 'asha_worker')
  with check (worker_id = (select app_current_user_id()));
create policy visits_delete on visits for delete to asha_app
  using (worker_id = (select app_current_user_id()) and (select app_current_role()) = 'asha_worker');

create policy follow_ups_select on follow_ups for select to asha_app using (
  worker_id = (select app_current_user_id())
  or ((select app_current_role()) = 'supervisor' and app_is_supervisor_of(worker_id))
);
create policy follow_ups_insert on follow_ups for insert to asha_app with check (
  worker_id = (select app_current_user_id())
  and (select app_current_role()) = 'asha_worker'
);
create policy follow_ups_update on follow_ups for update to asha_app
  using (worker_id = (select app_current_user_id()) and (select app_current_role()) = 'asha_worker')
  with check (worker_id = (select app_current_user_id()));
create policy follow_ups_delete on follow_ups for delete to asha_app
  using (worker_id = (select app_current_user_id()) and (select app_current_role()) = 'asha_worker');

create policy audit_select_admin on audit_events for select to asha_app
  using ((select app_current_role()) = 'admin');

-- ---------------------------------------------------------------------------
-- Privileges for the runtime role. Nothing is granted by default.
-- ---------------------------------------------------------------------------

revoke all on all tables in schema public from public;
revoke all on all functions in schema public from public;

grant usage on schema public to asha_app;

-- Column list on purpose: password_hash is never readable by asha_app.
grant select (id, email, full_name, role, preferred_language, is_active, created_at, updated_at)
  on users to asha_app;
grant update (full_name, preferred_language) on users to asha_app;

grant select on supervisor_assignments to asha_app;
grant select, insert, update, delete on visits to asha_app;
grant select, insert, update, delete on follow_ups to asha_app;
grant select on audit_events to asha_app;

grant execute on function
  app_current_user_id(), app_current_role(), app_is_supervisor_of(uuid),
  auth_register(text, text, text, text), auth_login(text, text, bytea, integer),
  auth_logout(bytea),
  admin_set_user_role(uuid, text), admin_set_user_active(uuid, boolean),
  admin_assign_supervisor(uuid, uuid), admin_unassign_supervisor(uuid, uuid),
  admin_system_stats()
to asha_app;
