import { useAuth } from './AuthContext.jsx';
import AuthPage from './pages/AuthPage.jsx';

export default function App() {
  const { user, loading, logout } = useAuth();

  if (loading) return <p className="card">Loading…</p>;
  if (!user) return <AuthPage />;

  return (
    <main className="card">
      <h1>Hello, {user.name}</h1>
      <p>Your dashboard comes next.</p>
      <button onClick={logout}>Log out</button>
    </main>
  );
}