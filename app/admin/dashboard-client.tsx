'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { PublicRecord } from '@/lib/records';
import { AdminShell } from '@/components/AdminShell';

export function DashboardClient({ username, initialRecords }: { username: string; initialRecords: PublicRecord[] }) {
  const [records, setRecords] = useState(initialRecords);
  const recent = records.slice(0, 6);
  const latest = records[0];
  const withPhotos = records.filter((r) => Boolean(r.photoData)).length;

  async function handleDelete(id: number, name: string) {
    if (!confirm(`Delete license record for ${name}?`)) return;
    const res = await fetch(`/api/admin/records/${id}`, { method: 'DELETE' });
    if (res.ok) setRecords((prev) => prev.filter((r) => r.id !== id));
  }

  return (
    <AdminShell
      username={username}
      active="dashboard"
      title="Punjab DLIMS Overview"
      subtitle="Manage Punjab driving licenses, export PDF/PNG cards, and verify CNIC records"
    >
      <div className="pk-hero-bar">
        <div>
          <h2>Smart License Card Studio</h2>
          <p>Create a new driving license card with automatic CNIC QR verification and PDF export.</p>
        </div>
        <div className="pk-actions">
          <Link href="/admin/records/new" className="pk-btn-gold" style={{ width: 'auto', textDecoration: 'none' }}>+ Issue New Card</Link>
          <Link href="/admin/records" className="pk-top-ghost">Browse All ({records.length})</Link>
        </div>
      </div>

      <section className="pk-stats-grid">
        <div className="pk-stat-card">
          <span>Issued Licenses</span>
          <strong>{records.length}</strong>
          <small>{withPhotos} with custom portrait</small>
        </div>
        <div className="pk-stat-card">
          <span>Latest License</span>
          <strong style={{ fontSize: 17 }}>{latest ? latest.licenseNumber : '—'}</strong>
          <small>{latest ? `${latest.name} · ${latest.district}` : 'No records yet'}</small>
        </div>
        <div className="pk-stat-card">
          <span>QR Verification</span>
          <strong style={{ fontSize: 17 }}>Active</strong>
          <small>Instant CNIC lookup enabled</small>
        </div>
      </section>

      <section className="pk-panel">
        <div className="pk-panel-head">
          <h2>Recent Licenses ({records.length})</h2>
          <Link href="/admin/records" className="pk-btn-outline">Full Directory &rarr;</Link>
        </div>

        <div className="pk-mobile-cards">
          {recent.map((rec) => (
            <div className="pk-rec-card" key={rec.id}>
              <div className="pk-rec-top">
                <span className="pk-mono">{rec.licenseNumber}</span>
                <span className="pk-pill">{rec.status}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '4px 0 8px' }}>
                <img
                  src={rec.photoData || '/sample-photo.png'}
                  alt={rec.name}
                  style={{ width: 38, height: 38, borderRadius: 8, objectFit: 'cover', objectPosition: 'center top', border: '1px solid #cbd5e1', flexShrink: 0 }}
                />
                <div>
                  <h3 style={{ margin: 0 }}>{rec.name}</h3>
                  <div className="pk-rec-meta" style={{ margin: 0 }}>CNIC: {rec.cnicFormatted} &middot; {rec.district}</div>
                </div>
              </div>
              <div className="pk-actions">
                <Link href={`/admin/card/${rec.id}`} className="pk-act pk-act-main">Card / Download</Link>
                <Link href={`/?s=${encodeURIComponent(rec.cnicClean)}`} target="_blank" className="pk-act">Verify</Link>
                <Link href={`/admin/records/new?edit=${rec.id}`} className="pk-act">Edit</Link>
                <button type="button" onClick={() => handleDelete(rec.id, rec.name)} className="pk-act pk-act-del">Delete</button>
              </div>
            </div>
          ))}
        </div>

        <div className="pk-table-wrap">
          <table className="pk-table">
            <thead>
              <tr>
                <th>License No.</th>
                <th>CNIC</th>
                <th>Name</th>
                <th>District</th>
                <th>Expiry</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((rec) => (
                <tr key={rec.id}>
                  <td className="pk-mono">{rec.licenseNumber}</td>
                  <td className="pk-mono">{rec.cnicFormatted}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <img
                        src={rec.photoData || '/sample-photo.png'}
                        alt={rec.name}
                        style={{ width: 34, height: 34, borderRadius: 8, objectFit: 'cover', objectPosition: 'center top', border: '1px solid #cbd5e1', flexShrink: 0 }}
                      />
                      <strong>{rec.name}</strong>
                    </div>
                  </td>
                  <td>{rec.district}</td>
                  <td>{rec.expiryDate}</td>
                  <td><span className="pk-pill">{rec.status}</span></td>
                  <td>
                    <div className="pk-actions">
                      <Link href={`/admin/card/${rec.id}`} className="pk-act pk-act-main">Card / Download</Link>
                      <Link href={`/?s=${encodeURIComponent(rec.cnicClean)}`} target="_blank" className="pk-act">Verify</Link>
                      <Link href={`/admin/records/new?edit=${rec.id}`} className="pk-act">Edit</Link>
                      <button type="button" onClick={() => handleDelete(rec.id, rec.name)} className="pk-act pk-act-del">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </AdminShell>
  );
}
