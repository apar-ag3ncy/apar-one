import { CalendarClockIcon, FileTextIcon } from 'lucide-react';
import { EmptyState } from './empty-state';

type DocumentsTabPlaceholderProps = {
  count: number;
  description?: string;
};

const DEFAULT_DESCRIPTION =
  'Documents render once Backend ships the documents service (P1.11). Restricted docs require a signed URL.';

export function DocumentsTabPlaceholder({
  count,
  description = DEFAULT_DESCRIPTION,
}: DocumentsTabPlaceholderProps) {
  return (
    <EmptyState
      icon={FileTextIcon}
      title={
        count === 0 ? 'No documents yet' : `${count} document${count === 1 ? '' : 's'} on file`
      }
      description={description}
    />
  );
}

type ActivityTabPlaceholderProps = {
  /** Optional context appended to the description (e.g. the entity name). */
  subject?: string;
  description?: string;
};

export function ActivityTabPlaceholder({ subject, description }: ActivityTabPlaceholderProps) {
  return (
    <EmptyState
      icon={CalendarClockIcon}
      title="Activity feed not wired yet"
      description={
        description ??
        `Activity${subject ? ` for ${subject}` : ''} wires up once Backend ships the activity log (P1.10) and per-module logging (e.g. P2.01 for clients).`
      }
    />
  );
}
