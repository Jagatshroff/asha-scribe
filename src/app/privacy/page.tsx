import Link from 'next/link';

const ROWS = [
  {
    what: 'Your account: name, email, access level, language',
    why: 'To sign you in and show you the right screens.',
    who: 'You and administrators.',
  },
  {
    what: 'Your password',
    why: 'To check your sign-in. Stored only as a bcrypt hash; nobody can read it back.',
    who: 'No one. The app itself cannot read the hash.',
  },
  {
    what: 'Visit records: patient name, visit date and type, notes, and the facts you confirmed',
    why: 'This is the record you asked the app to keep.',
    who: 'You, and supervisors an administrator has assigned to you. Administrators see counts only.',
  },
  {
    what: 'The transcript of what you said or typed',
    why: 'So you can compare the saved record with your own words.',
    who: 'The same people as the visit record.',
  },
  {
    what: 'Follow-up tasks and due dates',
    why: 'To remind you what to do next.',
    who: 'The same people as the visit record.',
  },
  {
    what: 'An activity log: sign-ins, and which record was created, changed or deleted',
    why: 'To trace changes and spot misuse. It holds record ids, never patient details.',
    who: 'Administrators.',
  },
];

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <Link href="/" className="text-sm font-semibold text-brand-strong underline">
        Back to ASHA Scribe
      </Link>
      <h1 className="mt-4 text-3xl font-bold">What ASHA Scribe stores and why</h1>
      <p className="notice notice-warn mt-4">
        This is a hackathon prototype. Enter synthetic (made-up) information only, never real patient details.
      </p>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[36rem] border-collapse text-left">
          <thead>
            <tr className="border-b-2 border-line">
              <th className="py-2 pr-4">What</th>
              <th className="py-2 pr-4">Why</th>
              <th className="py-2">Who can see it</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => (
              <tr key={row.what} className="border-b border-line align-top">
                <td className="py-3 pr-4 font-semibold">{row.what}</td>
                <td className="py-3 pr-4">{row.why}</td>
                <td className="py-3">{row.who}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="mt-8 text-xl font-bold">What ASHA Scribe does not store</h2>
      <ul className="mt-2 list-disc space-y-1 pl-6">
        <li>
          Voice recordings. Your browser turns speech into text; the audio is not uploaded or saved by ASHA Scribe.
        </li>
        <li>Anything you did not review and confirm. Nothing is saved until you press Save.</li>
      </ul>

      <h2 className="mt-8 text-xl font-bold">Voice input and your browser</h2>
      <p className="mt-2">
        Speech recognition runs through your browser’s built-in service. Some browsers, such as Chrome, send the
        audio to their own speech service to produce text. If you prefer that nothing leaves the device, type the
        visit description instead.
      </p>

      <h2 className="mt-8 text-xl font-bold">Deleting records</h2>
      <p className="mt-2">
        You can delete any of your own visit records from the visit’s detail page. Deleting a visit also deletes
        its follow-up tasks. The activity log keeps only the fact that a record was deleted, not its contents.
      </p>
    </main>
  );
}
