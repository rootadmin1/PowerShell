import { Loader2, CheckCircle2, XCircle, Clock, Ban } from 'lucide-react';
import { clsx } from 'clsx';
import type { JobStatus } from '../../types';

const CONFIG: Record<JobStatus, { label: string; icon: React.ElementType; classes: string }> = {
  Queued:    { label: 'Queued',    icon: Clock,        classes: 'bg-gray-100 text-gray-700' },
  Running:   { label: 'Running',   icon: Loader2,      classes: 'bg-blue-100 text-blue-700' },
  Completed: { label: 'Completed', icon: CheckCircle2, classes: 'bg-green-100 text-green-700' },
  Failed:    { label: 'Failed',    icon: XCircle,      classes: 'bg-red-100 text-red-700' },
  Cancelled: { label: 'Cancelled', icon: Ban,          classes: 'bg-yellow-100 text-yellow-700' },
};

interface Props {
  status: JobStatus;
}

export function JobStatusBadge({ status }: Props) {
  const { label, icon: Icon, classes } = CONFIG[status];
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium',
        classes
      )}
    >
      <Icon className={clsx('h-3 w-3', status === 'Running' && 'animate-spin')} />
      {label}
    </span>
  );
}
