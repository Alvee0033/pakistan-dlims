'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { AdminShell } from '@/components/AdminShell';

export function SettingsForm({ username }: { username: string }) {
  const router = useRouter();
  const [newUsername, setNewUsername] = useState(username);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newUsername, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not update credentials.');
        return;
      }
      setCurrentPassword('');
      setNewPassword('');
      setSuccess('Admin credentials updated successfully.');
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminShell
      username={username}
      active="settings"
      title="Account Settings"
      subtitle="Update administrator username and password"
    >
      <section className="pk-panel" style={{ maxWidth: 520 }}>
        <div className="pk-panel-head">
          <h2>Administrator Credentials</h2>
        </div>
        <div className="pk-panel-body">
          <form onSubmit={onSubmit}>
            <div className="pk-field" style={{ marginBottom: 14 }}>
              <label>Admin Username</label>
              <input type="text" value={newUsername} onChange={(e) => setNewUsername(e.target.value)} required />
            </div>
            <div className="pk-field" style={{ marginBottom: 14 }}>
              <label>Current Password</label>
              <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required />
            </div>
            <div className="pk-field" style={{ marginBottom: 16 }}>
              <label>New Password (leave blank to keep current)</label>
              <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Minimum 6 characters" />
            </div>

            {error && <div className="pk-err">{error}</div>}
            {success && <div className="pk-ok">{success}</div>}

            <button type="submit" className="pk-btn-gold" disabled={saving}>
              {saving ? 'Updating...' : 'Save Credentials'}
            </button>
          </form>
        </div>
      </section>
    </AdminShell>
  );
}
