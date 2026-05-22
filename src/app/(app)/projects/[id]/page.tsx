import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ProjectDetailTabs } from '@/components/projects/project-detail-tabs';
import { findSampleProject } from '@/components/projects/sample-data';
import { PROJECT_STATUS_LABELS, PROJECT_STATUS_TONES } from '@/components/projects/types';
import { DetailHeader } from '@/components/shared/detail-header';
import { StatusBadge } from '@/components/shared/status-badge';
import { StubAction } from '@/components/shared/stub-action';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const project = findSampleProject(id);
  return {
    title: project
      ? `${project.code} · ${project.name} · Apār Dashboard`
      : 'Project · Apār Dashboard',
  };
}

export default async function ProjectDetailPage({ params }: Props) {
  const { id } = await params;
  // TODO(backend): swap for getProject(id) once Backend ships the query helper.
  const project = findSampleProject(id);
  if (!project) notFound();

  return (
    <>
      <DetailHeader
        backHref="/projects"
        backLabel="All projects"
        eyebrow={project.code}
        title={project.name}
        status={
          <StatusBadge
            tone={PROJECT_STATUS_TONES[project.status]}
            label={PROJECT_STATUS_LABELS[project.status]}
          />
        }
        subtitle={
          <>
            For{' '}
            <Link href={`/clients/${project.clientId}`} className="text-foreground hover:underline">
              {project.clientName}
            </Link>{' '}
            · Lead {project.leadName}
          </>
        }
        actions={
          <>
            <StubAction variant="outline">Edit</StubAction>
            <StubAction>New deliverable</StubAction>
          </>
        }
      />
      <ProjectDetailTabs project={project} />
    </>
  );
}
