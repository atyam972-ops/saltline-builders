import LeadsBoard from '@/components/cms/LeadsBoard';
import { listLeads } from '@/lib/sales';

export const dynamic = 'force-dynamic';

export default async function CmsLeadsPage() {
  const leads = await listLeads();
  return <LeadsBoard initial={leads} />;
}
