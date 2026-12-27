import { useState } from 'react';
import { api } from '../api.js';

const EMPTY = { currentPassword: '', newPassword: '', confirm: '' };
const FIELDS = [
  ['currentPassword', 'Current password'],
  ['newPassword', 'New password'],
  ['confirm', 'Repeat new password'],
];

export default function ChangePassword() {
  const [form, setForm] = useState(EMPTY);
  const [message, setMessage] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    if (form.newPassword !== form.confirm) return setMessage('New passwords don’t match');
    try {
      await api('/auth/password', { method: 'PUT', body: form });
      setForm(EMPTY);
      setMessage('Password changed');
    } catch (err) {
      setMessage(err.message);
    }
  };

  return (
    <details>
      <summary>Change password</summary>
      <form onSubmit={submit}>
        {FIELDS.map(([name, label]) => (
          <label key={name}>{label}
            <input type="password" value={form[name]} required
              minLength={name === 'currentPassword' ? undefined : 8}
              onChange={(e) => setForm({ ...form, [name]: e.target.value })} />
          </label>
        ))}
        {message && <p role="status">{message}</p>}
        <button>Update password</button>
      </form>
    </details>
  );
}