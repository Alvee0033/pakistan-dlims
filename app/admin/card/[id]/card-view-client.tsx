'use client';

import Link from 'next/link';
import type { PublicRecord } from '@/lib/records';
import { PakistanCard } from '@/components/PakistanCard';
import { AdminShell } from '@/components/AdminShell';
import '@/components/pakistan-card.css';

export function CardViewClient({
  username,
  record,
  qr,
  verifyUrl,
}: {
  username: string;
  record: PublicRecord;
  qr: string;
  verifyUrl: string;
}) {
  return (
    <AdminShell
      username={username}
      active="records"
      title={`License Card · ${record.licenseNumber}`}
      subtitle={`${record.name} · CNIC ${record.cnicFormatted}`}
    >
      <div className="adm-card" style={{ padding: 16 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div style={{ fontSize: 13, color: 'var(--adm-muted)' }}>
            QR Verification URL: <code style={{ color: '#0f172a', fontWeight: 700 }}>{verifyUrl}</code>
          </div>
          <div className="adm-actions">
            <button type="button" onClick={() => window.print()} className="adm-btn-accent">Print / Save PDF</button>
            <Link href={`/?s=${encodeURIComponent(record.cnicClean)}`} target="_blank" className="adm-btn-outline">Open Verification Page</Link>
            <Link href={`/admin/records/new?edit=${record.id}`} className="adm-btn-outline">Edit Record</Link>
          </div>
        </div>

        <PakistanCard record={record} qr={qr} useDefaultMedia />
      </div>
    </AdminShell>
  );
}
