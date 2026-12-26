import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import BudgetForm from '../components/BudgetForm.jsx';
import Summary, { Breakdown } from '../components/Summary.jsx';
import Expenses from '../components/Expenses.jsx';
import Categories from '../components/Categories.jsx';
import DeleteAccount from '../components/DeleteAccount.jsx';

const TABS = ['Expenses', 'Breakdown', 'Settings'];

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('Expenses');

  const load = useCallback(async () => {
    const { budget } = await api('/budget');
    const [c, e, s] = await Promise.all([
      api('/categories'),
      api(budget ? `/expenses?from=${budget.startDate}` : '/expenses'),
      api('/summary'),
    ]);
    setData({ budget, categories: c.categories, expenses: e.expenses, summary: s.summary });
  }, []);

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, [load]);

  const run = async (action) => {
    setError('');
    try {
      await action();
      await load();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  };

  const content = () => {
    if (!data.budget) return <div className="panel"><BudgetForm budget={null} run={run} /></div>;

    return (
      <>
        <Summary summary={data.summary} />
        <nav className="tabs">
          {TABS.map((t) => (
            <button key={t} className={t === tab ? 'active' : ''} onClick={() => setTab(t)}>{t}</button>
          ))}
        </nav>
        {tab === 'Expenses' && <Expenses {...data} run={run} />}
        {tab === 'Breakdown' && <Breakdown summary={data.summary} />}
        {tab === 'Settings' && (
          <div className="settings">
            <div className="panel"><BudgetForm budget={data.budget} run={run} /></div>
            <div className="panel chips"><Categories categories={data.categories} run={run} /></div>
            <div className="panel"><DeleteAccount /></div>
          </div>
        )}
      </>
    );
  };

  return (
    <main className="dashboard">
      <header>
        <div>
          <h1 className="brand">Hisaab Rakho</h1>
          <span>{user.name}’s budget</span>
        </div>
        <button onClick={logout}>Log out</button>
      </header>
      {error && <p className="error panel" role="alert">{error}</p>}
      {data ? content() : !error && <p>Loading…</p>}
    </main>
  );
}