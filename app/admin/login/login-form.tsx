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
    <main className="pk-login-wrap">
      <div className="pk-login-split">
        <div className="pk-login-hero">
          <div className="pk-login-hero-badge">TRAFFIC POLICE PUNJAB</div>
          <div>
            <h2>DLIMS Card Issuance &amp; Verification</h2>
            <p>Issue smart driving license cards, download print-ready PDF &amp; PNG sheets, and manage CNIC QR verification records.</p>
          </div>
          <Link href="/" style={{ color: '#fde68a', fontSize: 13, fontWeight: 700, textDecoration: 'none' }}>
            &larr; Open Public CNIC Portal
          </Link>
        </div>

        <form className="pk-login-form" onSubmit={onSubmit}>
          <h1>Administrator Sign In</h1>
          <p className="pk-login-sub">Enter your DLIMS Punjab console credentials</p>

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

          {error && <div className="pk-err">{error}</div>}

          <button type="submit" className="pk-btn-gold" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In to Console'}
          </button>
        </form>
      </div>
    </main>
  );
}
