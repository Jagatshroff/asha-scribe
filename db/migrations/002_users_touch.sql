-- Stamp users.updated_at in the database. asha_app may update only
-- full_name and preferred_language, so it cannot set updated_at itself.
set search_path = public, extensions, pg_temp;

create trigger users_touch before update on users
  for each row execute function touch_updated_at();
