'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import type { ReactNode } from 'react';

type NavKey = 'dashboard' | 'records' | 'new' | 'settings';

function NavIcon({ name }: { name: NavKey }) {
  const props = { width: 17, height: 17, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true };
  if (name === 'dashboard') {
    return (
      <svg {...props}>
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    );
  }
  if (name === 'records') {
    return (
      <svg {...props}>
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <line x1="7" y1="9" x2="17" y2="9" />
        <line x1="7" y1="13" x2="13" y2="13" />
      </svg>
    );
  }
  if (name === 'new') {
    return (
      <svg {...props}>
        <circle cx="12" cy="12" r="9" />
        <line x1="12" y1="8" x2="12" y2="16" />
        <line x1="8" y1="12" x2="16" y2="12" />
      </svg>
    );
  }
  return (
    <svg {...props}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c0-4 4-6 8-6s8 2 8 6" />
    </svg>
  );
}

export function AdminShell({
  username,
  active,
  title,
  subtitle,
  children,
}: {
  username: string;
  active: NavKey;
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  async function logout() {
    await fetch('/api/admin/session', { method: 'DELETE' });
    router.push('/admin/login');
    router.refresh();
  }

  const navItems: { key: NavKey; label: string; href: string }[] = [
    { key: 'dashboard', label: 'Overview', href: '/admin' },
    { key: 'records', label: 'Directory', href: '/admin/records' },
    { key: 'new', label: 'Issue Card', href: '/admin/records/new' },
    { key: 'settings', label: 'Account', href: '/admin/settings' },
  ];

  return (
    <div className="pk-shell">
      <header className="pk-topnav">
        <div className="pk-topnav-inner">
          <Link href="/admin" className="pk-brand">
            <div className="pk-brand-pill">PK</div>
            <div>
              <strong>Punjab DLIMS</strong>
              <span>{username} &middot; Admin</span>
            </div>
          </Link>

          <nav className="pk-desktop-tabs" aria-label="Admin navigation">
            {navItems.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                className={`pk-tab ${active === item.key || pathname === item.href ? 'is-active' : ''}`}
              >
                <NavIcon name={item.key} />
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>

          <div className="pk-top-right">
            <Link href="/" className="pk-top-ghost">Verify Site</Link>
            <button type="button" onClick={logout} className="pk-top-ghost">Sign out</button>
          </div>
        </div>
      </header>

      <main className="pk-main">
        <div className="pk-page-banner">
          <div>
            <h1>{title}</h1>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <Link href="/admin/records/new" className="pk-btn-emerald">+ Issue License Card</Link>
        </div>
        {children}
      </main>

      <nav className="pk-bottom-dock" aria-label="Mobile admin navigation">
        {navItems.map((item) => (
          <Link
            key={item.key}
            href={item.href}
            className={`pk-dock-item ${active === item.key || pathname === item.href ? 'is-active' : ''}`}
          >
            <NavIcon name={item.key} />
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
