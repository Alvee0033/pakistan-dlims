'use client';

import { useState } from 'react';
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
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState('');

  function triggerDownload(dataUrl: string, filename: string) {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
  }

  async function downloadSide(side: 'front' | 'back') {
    setBusy(side);
    setError('');
    try {
      const node = document.getElementById(`pk-card-${side}`);
      if (!node) throw new Error('Card preview unavailable');
      const { toPng } = await import('html-to-image');
      const dataUrl = await toPng(node, { pixelRatio: 2, cacheBust: true });
      triggerDownload(dataUrl, `punjab-dl-${record.licenseNumber}-${side}.png`);
    } catch {
      setError('Could not export PNG. Use Download PDF instead.');
    } finally {
      setBusy(null);
    }
  }

  return (
    <AdminShell
      username={username}
      active="records"
      title={`License Card · ${record.licenseNumber}`}
      subtitle={`${record.name} · CNIC ${record.cnicFormatted}`}
    >
      <div className="pk-panel pk-card-wrap" style={{ padding: 16 }}>
        <div className="pk-card-toolbar">
          <div style={{ fontSize: 13, color: 'var(--pk-muted)' }}>
            QR Verification URL: <code style={{ color: '#0f1f17', fontWeight: 700 }}>{verifyUrl}</code>
          </div>
          <div className="pk-actions">
            <button type="button" onClick={() => void downloadSide('front')} disabled={!!busy} className="pk-btn-outline">
              {busy === 'front' ? 'Preparing...' : 'Download Front PNG'}
            </button>
            <button type="button" onClick={() => void downloadSide('back')} disabled={!!busy} className="pk-btn-outline">
              {busy === 'back' ? 'Preparing...' : 'Download Back PNG'}
            </button>
            <button type="button" onClick={() => triggerDownload(qr, `punjab-dl-${record.licenseNumber}-qr.png`)} className="pk-btn-outline">
              Download QR PNG
            </button>
            <button type="button" onClick={() => window.print()} className="pk-btn-emerald">
              Download PDF
            </button>
            <Link href={`/?s=${encodeURIComponent(record.cnicClean)}`} target="_blank" className="pk-btn-outline">
              Verify Page
            </Link>
            <Link href={`/admin/records/new?edit=${record.id}`} className="pk-btn-outline">
              Edit
            </Link>
          </div>
        </div>

        {error && <div className="pk-err">{error}</div>}

        <PakistanCard record={record} qr={qr} useDefaultMedia />
      </div>
    </AdminShell>
  );
}
