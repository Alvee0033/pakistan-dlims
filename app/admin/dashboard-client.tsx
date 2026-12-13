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
      title="Dashboard"
      subtitle="Overview of Punjab driving license records and QR verification"
    >
      <section className="adm-kpis">
        <div className="adm-kpi">
          <span>Total Licenses</span>
          <strong>{records.length}</strong>
          <small>Active in database</small>
        </div>
        <div className="adm-kpi">
          <span>With Portrait</span>
          <strong>{withPhotos}</strong>
          <small>{records.length ? `${Math.round((withPhotos / records.length) * 100)}% custom` : '0%'}</small>
        </div>
        <div className="adm-kpi">
          <span>Latest License</span>
          <strong style={{ fontSize: 16 }}>{latest ? latest.licenseNumber : '—'}</strong>
          <small>{latest ? latest.name : 'No records yet'}</small>
        </div>
        <div className="adm-kpi">
          <span>System Status</span>
          <strong style={{ fontSize: 17, color: '#15803d' }}>Online</strong>
          <small>QR Verification Ready</small>
        </div>
      </section>

      <section className="adm-card">
        <div className="adm-card-head">
          <h2>Recent Records ({records.length})</h2>
          <Link href="/admin/records" className="adm-btn-outline">View Full Directory &rarr;</Link>
        </div>

        <div className="adm-mobile-list">
          {recent.map((rec) => (
            <div className="adm-mobile-item" key={rec.id}>
              <div className="adm-mobile-item-top">
                <span className="adm-mono">{rec.licenseNumber}</span>
                <span className="adm-badge">{rec.status}</span>
              </div>
              <h3>{rec.name}</h3>
              <div className="adm-mobile-meta">CNIC: {rec.cnicFormatted} &middot; {rec.district}</div>
              <div className="adm-actions">
                <Link href={`/admin/card/${rec.id}`} className="adm-act adm-act-primary">Card / QR</Link>
                <Link href={`/?s=${encodeURIComponent(rec.cnicClean)}`} target="_blank" className="adm-act">Verify</Link>
                <Link href={`/admin/records/new?edit=${rec.id}`} className="adm-act">Edit</Link>
                <button type="button" onClick={() => handleDelete(rec.id, rec.name)} className="adm-act adm-act-danger">Delete</button>
              </div>
            </div>
          ))}
          {recent.length === 0 && <p style={{ color: 'var(--adm-muted)', margin: 8 }}>No records yet. Click &ldquo;+ New Card&rdquo; to create one.</p>}
        </div>

        <div className="adm-table-wrap">
          <table className="adm-table">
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
                  <td className="adm-mono">{rec.licenseNumber}</td>
                  <td className="adm-mono">{rec.cnicFormatted}</td>
                  <td><strong>{rec.name}</strong></td>
                  <td>{rec.district}</td>
                  <td>{rec.expiryDate}</td>
                  <td><span className="adm-badge">{rec.status}</span></td>
                  <td>
                    <div className="adm-actions">
                      <Link href={`/admin/card/${rec.id}`} className="adm-act adm-act-primary">Card / QR</Link>
                      <Link href={`/?s=${encodeURIComponent(rec.cnicClean)}`} target="_blank" className="adm-act">Verify</Link>
                      <Link href={`/admin/records/new?edit=${rec.id}`} className="adm-act">Edit</Link>
                      <button type="button" onClick={() => handleDelete(rec.id, rec.name)} className="adm-act adm-act-danger">Delete</button>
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
