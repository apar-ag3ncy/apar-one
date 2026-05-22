'use client';

import { FolderKanbanIcon } from 'lucide-react';
import { DataTable } from '@/components/data-table';
import { projectColumns } from './columns';
import type { Project } from './types';

export function ProjectsList({ data }: { data: readonly Project[] }) {
  return (
    <DataTable
      columns={projectColumns}
      data={data as Project[]}
      exportFilename="projects"
      initialSorting={[{ id: 'startedAt', desc: true }]}
      searchPlaceholder="Search projects, code, client, lead…"
      emptyState={{
        icon: FolderKanbanIcon,
        title: 'No projects yet',
        description:
          'Create a project under a client to start tracking deliverables and milestones.',
      }}
    />
  );
}
