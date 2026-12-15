import ProjectsManager from '@/components/cms/ProjectsManager';
import { listProjects } from '@/lib/sales';

export const dynamic = 'force-dynamic';

export default async function CmsProjectsPage() {
  const projects = await listProjects();
  return <ProjectsManager initial={projects} />;
}
