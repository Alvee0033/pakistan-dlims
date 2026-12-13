'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export function LoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/admin/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Sign in failed.');
        return;
      }
      router.push('/admin');
      router.refresh();
    } catch {
      setError('Could not connect to server.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <form className="login-card" onSubmit={onSubmit}>
        <div className="login-brand">
          <img src="/dlims-logo.png" alt="DLIMS Punjab" style={{ height: 40, width: 'auto' }} />
          <div>
            <div className="admin-eyebrow">PUNJAB TRAFFIC POLICE</div>
            <h1>DLIMS Admin Console</h1>
          </div>
        </div>
        <p>Sign in to manage Punjab driving license records, cards, and QR verification.</p>

        <label>
          Username
          <input
            type="text"
            placeholder="Enter username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </label>

        <label>
          Password
          <input
            type="password"
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>

        {error && <div className="admin-error">{error}</div>}

        <button type="submit" className="admin-primary" disabled={loading}>
          {loading ? 'Signing in...' : 'Sign In'}
        </button>

        <Link href="/" className="back-link">&larr; Return to Verification Portal</Link>
      </form>
    </main>
  );
}
