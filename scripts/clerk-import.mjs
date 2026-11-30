// Imports ASHA Scribe users into Clerk, keeping their passwords.
//
// Reads JSON lines on stdin: {id, email, full_name, password_hash, phone?}. Produce
// them with scripts/clerk-import.sh, which reads the database as an owner
// (the app role cannot read password hashes). Prints {id, clerk_user_id}
// lines for linking. Needs CLERK_SECRET_KEY (or a proxy that injects it).
//
// - bcrypt hashes from pgcrypto ($2a$) are imported as-is: people keep their
//   current password; nothing is re-hashed or exposed.
// - external_id = the database user id, so a re-run finds existing users
//   instead of creating duplicates.
import readline from 'node:readline';

const KEY = process.env.CLERK_SECRET_KEY;
if (!KEY) throw new Error('Set CLERK_SECRET_KEY');
const api = async (method, path, body) => {
  const r = await fetch(`https://api.clerk.com/v1${path}`, {
    method,
    headers: { Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  const data = await r.json().catch(() => null);
  return { status: r.status, data };
};

let created = 0, existing = 0, failed = 0;
for await (const line of readline.createInterface({ input: process.stdin })) {
  if (!line.trim()) continue;
  const u = JSON.parse(line);
  const found = await api('GET', `/users?external_id=${encodeURIComponent(u.id)}`);
  let clerkId = Array.isArray(found.data) && found.data[0]?.id;
  if (clerkId) existing++;
  else {
    const [first, ...rest] = u.full_name.split(' ');
    const r = await api('POST', '/users', {
      external_id: u.id,
      email_address: [u.email],
      ...(u.phone ? { phone_number: [u.phone] } : {}),
      first_name: first,
      last_name: rest.join(' ') || undefined,
      password_digest: u.password_hash,
      password_hasher: 'bcrypt',
      skip_password_checks: true,
    });
    if (r.status >= 300) {
      failed++;
      console.error(`FAILED ${u.email}: ${r.status} ${r.data?.errors?.map((e) => e.long_message || e.code).join('; ')}`);
      continue;
    }
    clerkId = r.data.id;
    created++;
  }
  console.log(JSON.stringify({ id: u.id, clerk_user_id: clerkId }));
}
console.error(`created ${created}, already in Clerk ${existing}, failed ${failed}`);
