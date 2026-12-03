import { useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { getToken, clearToken } from './lib/auth';
import { BankProvider, useBank } from './lib/bank';
import ServerWake from './components/ServerWake';
import NavBar from './components/NavBar';
import Login from './pages/Login';
import Home from './pages/Home';
import Lesson from './pages/Lesson';
import Plan from './pages/Plan';
import Progress from './pages/Progress';
import Settings from './pages/Settings';
import CodingMenu from './pages/CodingMenu';

function Shell({ onLogout }) {
  const { bank, error, refresh } = useBank();
  if (!bank) {
    return (
      <div className="center-screen">
        {error ? (
          <>
            <p className="muted">Could not load questions: {error}</p>
            <button className="btn" onClick={refresh}>Try again</button>
          </>
        ) : (
          <div className="spinner" aria-label="Loading" />
        )}
      </div>
    );
  }
  return (
    <>
      <main className="page">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/lesson/:section" element={<Lesson />} />
          <Route path="/coding" element={<CodingMenu />} />
          <Route path="/plan" element={<Plan />} />
          <Route path="/progress" element={<Progress />} />
          <Route path="/settings" element={<Settings onLogout={onLogout} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <NavBar />
    </>
  );
}

export default function App() {
  const [loggedIn, setLoggedIn] = useState(!!getToken());
  const [serverReady, setServerReady] = useState(false);

  useEffect(() => {
    const onLogout = () => setLoggedIn(false);
    window.addEventListener('techilingo:logout', onLogout);
    return () => window.removeEventListener('techilingo:logout', onLogout);
  }, []);

  const logout = () => {
    clearToken();
    setLoggedIn(false);
  };

  if (!serverReady) return <ServerWake onReady={() => setServerReady(true)} />;
  if (!loggedIn) return <Login onLogin={() => setLoggedIn(true)} />;
  return (
    <BankProvider>
      <Shell onLogout={logout} />
    </BankProvider>
  );
}
