import Link from 'next/link';

type Tone = 'neutral' | 'warn' | 'danger' | 'ok';

const TONE: Record<Tone, string> = {
  neutral: 'text-ink',
  warn: 'text-warn',
  danger: 'text-danger',
  ok: 'text-brand-strong',
};

// One headline number with its label. Links to the list behind the number.
export function StatCard({ label, value, href, tone = 'neutral', hint }: { label: string; value: number; href?: string; tone?: Tone; hint?: string }) {
  const body = (
    <>
      <p className="text-sm font-semibold text-muted">{label}</p>
      <p className={`tabular mt-1 text-4xl font-bold leading-none ${value > 0 ? TONE[tone] : 'text-ink'}`}>{value}</p>
      {hint && <p className="mt-1 text-sm text-muted">{hint}</p>}
    </>
  );
  if (!href) return <div className="card card-raised">{body}</div>;
  return (
    <Link href={href} className="card card-raised block hover:border-brand">
      {body}
    </Link>
  );
}
