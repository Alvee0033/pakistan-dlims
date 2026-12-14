'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import type { PublicRecord } from '@/lib/records';
import { AdminShell } from '@/components/AdminShell';

export function RecordsClient({ username, initialRecords }: { username: string; initialRecords: PublicRecord[] }) {
  const [records, setRecords] = useState(initialRecords);
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return records;
    const cleanQ = q.replace(/\D/g, '');
    return records.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.licenseNumber.toLowerCase().includes(q) ||
        r.district.toLowerCase().includes(q) ||
        r.cnicFormatted.includes(q) ||
        (cleanQ && r.cnicClean.includes(cleanQ))
    );
  }, [records, query]);

  async function handleDelete(id: number, name: string) {
    if (!confirm(`Delete license record for ${name}?`)) return;
    const res = await fetch(`/api/admin/records/${id}`, { method: 'DELETE' });
    if (res.ok) setRecords((prev) => prev.filter((r) => r.id !== id));
  }

  return (
    <AdminShell
      username={username}
      active="records"
      title="License Directory"
      subtitle="Search records, download cards (PDF/PNG), verify CNIC QR links, edit, or delete"
    >
      <section className="pk-panel">
        <div className="pk-panel-head">
          <h2>All Records ({filtered.length})</h2>
          <input
            type="search"
            className="pk-search"
            placeholder="Search CNIC, License No, Name, District..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="pk-mobile-cards">
          {filtered.map((rec) => (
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
          {filtered.length === 0 && <p style={{ color: 'var(--pk-muted)', margin: 8 }}>No matching records found.</p>}
        </div>

        <div className="pk-table-wrap">
          <table className="pk-table">
            <thead>
              <tr>
                <th>License No.</th>
                <th>CNIC</th>
                <th>Name</th>
                <th>Father Name</th>
                <th>District</th>
                <th>Expiry</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((rec) => (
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
                  <td>{rec.fatherName}</td>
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
