import { useState } from 'react';
import { api } from '../api.js';
import { money } from '../money.js';

export default function Expenses({ summary, categories, expenses, run }) {
  const { from, to } = summary.cycle;
  const today = new Date().toLocaleDateString('en-CA');
  const empty = {
    categoryId: '', amount: '', note: '',
    date: today < from ? from : today > to ? to : today,
  };
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const names = Object.fromEntries(categories.map((c) => [c.id, c.name]));

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const reset = () => { setForm(empty); setEditId(null); };
  const field = (name, props) => (
    <input name={name} aria-label={name} value={form[name]} onChange={update} {...props} />
  );

  const submit = async (e) => {
    e.preventDefault();
    const ok = await run(() =>
      api(editId ? `/expenses/${editId}` : '/expenses', {
        method: editId ? 'PUT' : 'POST',
        body: { ...form, amount: Number(form.amount) },
      })
    );
    if (ok) reset();
  };

  const edit = ({ id, categoryId, amount, date, note }) => {
    setEditId(id);
    setForm({ categoryId, amount, date, note });
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this expense?')) return;
    const ok = await run(() => api(`/expenses/${id}`, { method: 'DELETE' }));
    if (ok && id === editId) reset();
  };

  return (
    <section className="panel">
      <form className="row" onSubmit={submit}>
        <select name="categoryId" aria-label="category" value={form.categoryId} onChange={update} required>
          <option value="">Category</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        {field('amount', { type: 'number', min: '0.01', step: '0.01', placeholder: 'Amount', required: true })}
        {field('date', { type: 'date', min: from, max: to, required: true })}
        {field('note', { maxLength: 200, placeholder: 'Note (optional)' })}
        <button>{editId ? 'Save' : 'Add'}</button>
        {editId && <button type="button" className="link" onClick={reset}>Cancel</button>}
      </form>

      {expenses.length === 0 ? <p>No expenses yet. Add your first one above.</p> : (
        <div className="table">
          <table>
            <thead>
              <tr><th>Date</th><th>Category</th><th>Note</th><th>Amount</th><th></th></tr>
            </thead>
            <tbody>
              {expenses.map((x) => (
                <tr key={x.id}>
                  <td>{x.date}</td>
                  <td>{names[x.categoryId]}</td>
                  <td>{x.note}</td>
                  <td>{money(x.amount, x.currency)}</td>
                  <td>
                    <button className="link" onClick={() => edit(x)}>Edit</button>{' '}
                    <button className="link" onClick={() => remove(x.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}