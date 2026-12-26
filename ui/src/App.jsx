import { useAuth } from './AuthContext.jsx';
import AuthPage from './pages/AuthPage.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Landing from './pages/Landing.jsx';
import Privacy from './pages/Privacy.jsx';

export default function App() {
  const { user, loading } = useAuth();
  const path = window.location.pathname;

  if (path === '/privacy') return <Privacy />;
  if (loading) return <p className="card">Loading…</p>;
  if (user) return <Dashboard />;
  return path === '/login' ? <AuthPage /> : <Landing />;
}