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
      subtitle="Search, view generated cards, verify QR links, edit, or delete records"
    >
      <section className="adm-card">
        <div className="adm-card-head">
          <h2>All Records ({filtered.length})</h2>
          <input
            type="search"
            className="adm-search"
            placeholder="Search CNIC, License No, Name, District..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="adm-mobile-list">
          {filtered.map((rec) => (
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
          {filtered.length === 0 && <p style={{ color: 'var(--adm-muted)', margin: 8 }}>No matching records found.</p>}
        </div>

        <div className="adm-table-wrap">
          <table className="adm-table">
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
                  <td className="adm-mono">{rec.licenseNumber}</td>
                  <td className="adm-mono">{rec.cnicFormatted}</td>
                  <td><strong>{rec.name}</strong></td>
                  <td>{rec.fatherName}</td>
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
