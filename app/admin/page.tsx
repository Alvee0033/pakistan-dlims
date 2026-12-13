import { requireAdmin } from '@/lib/auth';
import { listRecords } from '@/lib/records';
import { DashboardClient } from './dashboard-client';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const admin = await requireAdmin();
  const records = listRecords();
  return <DashboardClient username={admin.username} initialRecords={records} />;
}
