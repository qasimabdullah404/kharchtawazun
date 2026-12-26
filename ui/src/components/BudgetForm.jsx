import { useState } from 'react';
import { api } from '../api.js';

export default function BudgetForm({ budget, run }) {
  const [startDate, setStartDate] = useState(budget?.startDate ?? '');
  const [total, setTotal] = useState(budget?.total ?? '');

  const submit = (e) => {
    e.preventDefault();
    run(() => api('/budget', { method: 'PUT', body: { startDate, total: Number(total) } }));
  };

  return (
    <details open={!budget}>
      <summary>{budget ? 'Change budget' : 'Set up your budget'}</summary>
      <form onSubmit={submit}>
        <label>Start date
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
        </label>
        <label>Monthly budget (PKR)
          <input type="number" min="0.01" step="0.01" value={total}
            onChange={(e) => setTotal(e.target.value)} required />
        </label>
        <button>Save budget</button>
      </form>
    </details>
  );
}