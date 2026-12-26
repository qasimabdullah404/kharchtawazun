import { useState } from 'react';
import { api } from '../api.js';

export default function DeleteAccount() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    if (!window.confirm('Delete your account and all its data? This can’t be undone.')) return;
    try {
      await api('/auth/me', { method: 'DELETE', body: { password } });
      window.location.assign('/');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <details>
      <summary>Delete account</summary>
      <form onSubmit={submit}>
        <label>Your password
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button>Delete my account</button>
      </form>
    </details>
  );
}