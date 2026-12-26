import { useState } from 'react';
import { api } from '../api.js';

export default function Categories({ categories, run }) {
  const [name, setName] = useState('');

  const add = async (e) => {
    e.preventDefault();
    if (await run(() => api('/categories', { method: 'POST', body: { name } }))) setName('');
  };

  const rename = (c) => {
    const next = window.prompt('New name', c.name);
    if (next) run(() => api(`/categories/${c.id}`, { method: 'PATCH', body: { name: next } }));
  };

  return (
    <section>
      <h2>Categories</h2>
      <form onSubmit={add}>
        <label>New category
          <input value={name} maxLength="30" onChange={(e) => setName(e.target.value)} required />
        </label>
        <button>Add category</button>
      </form>
      <ul>
        {categories.map((c) => (
          <li key={c.id}>
            <span>{c.name}</span>
            {!c.isDefault && (
              <>
                <button className="link" onClick={() => rename(c)}>Rename</button>
                <button className="link" onClick={() => run(() => api(`/categories/${c.id}`, { method: 'DELETE' }))}>Delete</button>
              </>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}