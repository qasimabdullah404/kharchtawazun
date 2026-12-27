import { useState } from 'react';
import { useAuth } from '../AuthContext.jsx';

import Turnstile from '../components/Turnstile.jsx';

export default function AuthPage() {
  const { signIn } = useAuth();
  const [mode, setMode] = useState(
    new URLSearchParams(window.location.search).get('mode') === 'register' ? 'register' : 'login'
  );
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [turnstileToken, setToken] = useState('');
  const [attempt, setAttempt] = useState(0); // tokens work only once
  const isRegister = mode === 'register';

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await signIn(mode, isRegister ? { ...form, turnstileToken } : form);
    } catch (err) {
      setToken('');
      setAttempt((n) => n + 1);
      setError(err.message);
      setBusy(false);
    }
  };

  const toggle = () => {
    setMode(isRegister ? 'login' : 'register');
    setError('');
  };

  return (
    <main className="card">
       <a className="brand" href="/">Kharch Tawazun</a>
      <h1>{isRegister ? 'Create your account' : 'Log in to your budget'}</h1>
      <form onSubmit={submit}>
        {isRegister && (
          <label>
            Name
            <input name="name" value={form.name} onChange={update} required />
          </label>
        )}
        <label>
          Email
          <input name="email" type="email" value={form.email} onChange={update} required />
        </label>
        <label>
          Password
          <input name="password" type="password" value={form.password} onChange={update}
            minLength={isRegister ? 8 : undefined} required />
        </label>
        {isRegister && (
          <>
            <input name="website" onChange={update} tabIndex={-1} autoComplete="off"
              aria-hidden="true" style={{ position: 'absolute', left: '-9999px' }} />
            <Turnstile key={attempt} onToken={setToken} />
          </>
        )}
        {error && <p className="error" role="alert">{error}</p>}
        <button disabled={busy}>{isRegister ? 'Create account' : 'Log in'}</button>
      </form>
      <button type="button" className="link" onClick={toggle}>
        {isRegister ? 'I already have an account' : 'Create a new account'}
      </button>
    </main>
  );
}