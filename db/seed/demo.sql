-- Synthetic demonstration data. Every person and record here is made up.
-- Accounts use the reserved .test domain so they can never be real emails.
-- Dates are relative to today in India, so the dashboards always show a
-- realistic mix of overdue, due-today and upcoming work.
-- Runs as asha_owner. Safe to re-run: it removes only its own demo accounts.

set search_path = public, extensions, pg_temp;

delete from users where email like '%+clerk_test@example.com';

with today as (select (now() at time zone 'Asia/Kolkata')::date as d),
new_users as (
  insert into users (email, full_name, password_hash, role, preferred_language)
  values
    ('admin+clerk_test@example.com',      'Demo Administrator',            crypt('demo-admin-pass', gen_salt('bf', 12)),      'admin',       'en-IN'),
    ('supervisor+clerk_test@example.com', 'Meera Rao (demo supervisor)',   crypt('demo-supervisor-pass', gen_salt('bf', 12)), 'supervisor',  'en-IN'),
    ('asha1+clerk_test@example.com',      'Sunita Devi (demo worker)',     crypt('demo-worker-pass', gen_salt('bf', 12)),     'asha_worker', 'en-IN'),
    ('asha2+clerk_test@example.com',      'Kavitha Gowda (demo worker)',   crypt('demo-worker-pass', gen_salt('bf', 12)),     'asha_worker', 'kn-IN'),
    ('asha3+clerk_test@example.com',      'Rekha Yadav (demo, unassigned)', crypt('demo-worker-pass', gen_salt('bf', 12)),    'asha_worker', 'hi-IN')
  returning id, email
)
insert into supervisor_assignments (supervisor_id, worker_id)
select s.id, w.id
  from new_users s, new_users w
 where s.email = 'supervisor+clerk_test@example.com'
   and w.email in ('asha1+clerk_test@example.com', 'asha2+clerk_test@example.com');

-- Visits: (worker email, days ago, patient, type, notes, facts json, transcript, language)
create temporary table demo_visits (
  ref text, worker_email text, days_ago int, patient text, vtype text,
  notes text, facts jsonb, transcript text, lang text
) on commit drop;

insert into demo_visits values
  ('v1', 'asha1+clerk_test@example.com', 0, 'Lakshmi (synthetic)', 'antenatal',
   'Today I visited Lakshmi. She is seven months pregnant. Her next antenatal check-up is due next week.',
   '[{"label":"Pregnancy stage","value":"7 months","basis":"reported"}]',
   'Today I visited Lakshmi. She is seven months pregnant. Her next antenatal check-up is due next week. I need to follow up with her on Monday.',
   'en-IN'),
  ('v2', 'asha1+clerk_test@example.com', 3, 'Baby of Pooja (synthetic)', 'immunisation',
   'Baby is due for the next vaccination. Mother reports no fever.',
   '[{"label":"Immunisation mentioned","value":"vaccination","basis":"reported"},{"label":"Reported absent","value":"fever","basis":"reported"}]',
   'Visited Pooja. Her baby is due for the next vaccination. She says the baby has no fever.',
   'en-IN'),
  ('v3', 'asha1+clerk_test@example.com', 6, 'Anita (synthetic)', 'postnatal',
   'Delivered two weeks ago. Weight measured at the visit.',
   '[{"label":"Delivery","value":"Delivery mentioned","basis":"reported"},{"label":"Weight","value":"52 kg","basis":"confirmed"}]',
   'Visited Anita. She delivered two weeks ago. Weight 52 kg.',
   'en-IN'),
  ('v4', 'asha2+clerk_test@example.com', 1, 'ಲಕ್ಷ್ಮಿ (synthetic)', 'antenatal',
   'ಅವರು 7 ತಿಂಗಳ ಗರ್ಭಿಣಿ.',
   '[{"label":"Pregnancy stage","value":"7 ತಿಂಗಳು","basis":"reported"}]',
   'ನಿನ್ನೆ ನಾನು ಲಕ್ಷ್ಮಿ ಅವರ ಮನೆಗೆ ಭೇಟಿ ನೀಡಿದೆ. ಅವರು 7 ತಿಂಗಳ ಗರ್ಭಿಣಿ.',
   'kn-IN'),
  ('v5', 'asha3+clerk_test@example.com', 2, 'Geeta (synthetic)', 'general',
   'Household visit. Family reports everyone is well.',
   '[]',
   'Visited Geeta. Everyone in the family is well.',
   'en-IN');

create temporary table demo_ids (ref text primary key, visit_id uuid, worker_id uuid) on commit drop;

with inserted as (
  insert into visits (worker_id, client_request_id, patient_name, visit_date, visit_type, notes,
                      reported_facts, original_transcript, transcript_language, input_method)
  select u.id, gen_random_uuid(), dv.patient, (select (now() at time zone 'Asia/Kolkata')::date) - dv.days_ago,
         dv.vtype, dv.notes, dv.facts, dv.transcript, dv.lang, 'text'
    from demo_visits dv join users u on u.email = dv.worker_email
  returning id, worker_id, original_transcript
)
insert into demo_ids (ref, visit_id, worker_id)
select dv.ref, i.id, i.worker_id
  from inserted i join demo_visits dv on dv.transcript = i.original_transcript;

-- Follow-ups: (visit ref, action, due offset in days from today or null, completed?)
insert into follow_ups (visit_id, worker_id, action, due_date, status, completed_at)
select d.visit_id, d.worker_id, f.action,
       case when f.due_offset is null then null
            else (select (now() at time zone 'Asia/Kolkata')::date) + f.due_offset end,
       case when f.done then 'completed' else 'pending' end,
       case when f.done then now() - interval '1 hour' end
  from (values
    ('v1', 'Follow up with Lakshmi about the antenatal check-up', 3, false),
    ('v2', 'Remind Pooja about the baby''s vaccination', 0, false),
    ('v2', 'Check the baby''s immunisation card', -1, false),
    ('v3', 'Postnatal visit for Anita', -2, false),
    ('v3', 'Ask Anita about breastfeeding support', null, true),
    ('v4', 'ಮತ್ತೆ ಭೇಟಿ ನೀಡಿ (visit again)', 2, false),
    ('v5', 'Check on Geeta''s family next month', 20, false)
  ) as f(ref, action, due_offset, done)
  join demo_ids d on d.ref = f.ref;
