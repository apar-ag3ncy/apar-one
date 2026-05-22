import type { Metadata } from 'next';
import { Button } from '@/components/ui/button';
import { ProjectsList } from '@/components/projects/projects-list';
import { SAMPLE_PROJECTS } from '@/components/projects/sample-data';
import { PageHeader } from '@/components/shared/page-header';

export const metadata: Metadata = {
  title: 'Projects · Apār Dashboard',
};

export default function ProjectsPage() {
  // TODO(backend): replace with a query helper from src/lib/db/queries/projects.ts.
  const data = SAMPLE_PROJECTS;
  return (
    <>
      <PageHeader
        title="Projects"
        description={`${data.length} project${data.length === 1 ? '' : 's'} across all clients. Fee captured from SOWs — not computed.`}
        actions={
          <Button size="sm" disabled title="Server action pending (Backend agent).">
            New project
          </Button>
        }
      />
      <ProjectsList data={data} />
    </>
  );
}
