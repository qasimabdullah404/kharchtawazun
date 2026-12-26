import { money } from '../money.js';

export default function Summary({ summary: s }) {
  const stats = [['Remaining', s.remaining], ['Spent', s.spent], ['Budget', s.total]];

  return (
    <section className="panel">
      <div className="stats">
        {stats.map(([label, value]) => (
          <div key={label}>
            <span>{label}</span>
            <strong className={value < 0 ? 'error' : ''}>{money(value, s.currency)}</strong>
          </div>
        ))}
      </div>
      <progress max={s.total} value={Math.min(s.spent, s.total)} aria-label={`${s.percentUsed}% used`} />
      <span>{s.percentUsed}% of budget used</span>
    </section>
  );
}

export function Breakdown({ summary: s }) {
  return (
    <section className="panel">
      {s.byCategory.length === 0 && <p>Add an expense to see where your money goes.</p>}
      {s.byCategory.map((c) => (
        <div key={c.categoryId} className="bar">
          <span>{c.name}</span>
          <span>{money(c.spent, s.currency)}</span>
          <progress max={s.spent} value={c.spent} />
        </div>
      ))}
    </section>
  );
}