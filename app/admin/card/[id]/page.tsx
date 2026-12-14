import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { findById, generateQrDataUrl } from '@/lib/records';
import { CardViewClient } from './card-view-client';

export const dynamic = 'force-dynamic';

export default async function AdminCardPage({ params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  const { id } = await params;
  const record = findById(Number(id));
  if (!record) notFound();

  const h = await headers();
  const host = h.get('x-forwarded-host') || h.get('host') || 'localhost:3000';
  const proto = h.get('x-forwarded-proto') || (host.includes('localhost') ? 'http' : 'https');
  const origin = `${proto}://${host}`;
  const qr = await generateQrDataUrl(origin, record.cnicClean);
  const verifyUrl = `https://www.dlimss.com/punjab/${encodeURIComponent(record.cnicClean)}`;

  return <CardViewClient username={admin.username} record={record} qr={qr} verifyUrl={verifyUrl} />;
}
