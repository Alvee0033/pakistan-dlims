import { requireAdmin } from '@/lib/auth';
import { SettingsForm } from './settings-form';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  const admin = await requireAdmin();
  return <SettingsForm username={admin.username} />;
}
