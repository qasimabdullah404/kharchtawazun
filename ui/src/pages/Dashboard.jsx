import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import BudgetForm from '../components/BudgetForm.jsx';
import Summary, { Breakdown } from '../components/Summary.jsx';
import Expenses from '../components/Expenses.jsx';
import Categories from '../components/Categories.jsx';
import DeleteAccount from '../components/DeleteAccount.jsx';
import ChangePassword from '../components/ChangePassword.jsx';

const TABS = ['Expenses', 'Breakdown', 'Settings'];

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('Expenses');
  const [cycle, setCycle] = useState(null); // null = current cycle

    const load = useCallback(async () => {
    const { budget } = await api('/budget');
    const { summary } = await api(cycle === null ? '/summary' : `/summary?cycle=${cycle}`);
    const range = summary ? `?from=${summary.cycle.from}&to=${summary.cycle.to}` : '';
    const [c, e] = await Promise.all([api('/categories'), api(`/expenses${range}`)]);
    setData({ budget, summary, categories: c.categories, expenses: e.expenses });
  }, [cycle]);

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
              <nav className="tabs">
          <button disabled={data.summary.cycle.index === 0}
            onClick={() => setCycle(data.summary.cycle.index - 1)}>‹ Previous</button>
          <span>{data.summary.cycle.from} to {data.summary.cycle.to}</span>
          <button disabled={data.summary.cycle.index === data.summary.cycle.current}
            onClick={() => setCycle(data.summary.cycle.index + 1)}>Next ›</button>
        </nav>
        <Summary summary={data.summary} />
        <nav className="tabs">
          {TABS.map((t) => (
            <button key={t} className={t === tab ? 'active' : ''} onClick={() => setTab(t)}>{t}</button>
          ))}
        </nav>
                {tab === 'Expenses' && <Expenses key={data.summary.cycle.from} {...data} run={run} />}
        {tab === 'Breakdown' && <Breakdown summary={data.summary} />}
        {tab === 'Settings' && (
          <div className="settings">
            <div className="panel"><BudgetForm budget={data.budget} run={run} /></div>
            <div className="panel chips"><Categories categories={data.categories} run={run} /></div>
            <div className="panel"><ChangePassword /></div>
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
          <h1 className="brand">Kharch Tawazun</h1>
          <span>{user.name}’s budget</span>
        </div>
        <button onClick={logout}>Log out</button>
      </header>
      {error && <p className="error panel" role="alert">{error}</p>}
      {data ? content() : !error && <p>Loading…</p>}
    </main>
  );
}