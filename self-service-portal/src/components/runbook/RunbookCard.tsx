import { Clock, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '../ui/Badge';
import { RunbookIcon } from './RunbookIcon';
import type { Runbook } from '../../types';

const CATEGORY_COLORS: Record<string, 'default' | 'info' | 'success' | 'warning' | 'muted'> = {
  'User Management':    'default',
  'Group Management':   'info',
  'License Management': 'success',
  'Device Management':  'warning',
  'Security':           'warning',
  'Reporting':          'muted',
  'Other':              'muted',
};

interface Props {
  runbook: Runbook;
}

export function RunbookCard({ runbook }: Props) {
  return (
    <Link
      to={`/runbooks/${runbook.id}`}
      className="group flex flex-col rounded-xl border border-gray-200 bg-white p-5 shadow-sm
                 hover:border-brand-300 hover:shadow-md transition-all duration-150"
    >
      <div className="flex items-start justify-between">
        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-brand-50 text-brand-600 group-hover:bg-brand-100 transition-colors">
          <RunbookIcon name={runbook.iconName} className="h-5 w-5" />
        </div>
        <ChevronRight className="h-5 w-5 text-gray-300 group-hover:text-brand-500 group-hover:translate-x-0.5 transition-all" />
      </div>

      <div className="mt-4 flex-1">
        <h3 className="font-semibold text-gray-900 group-hover:text-brand-700 transition-colors">
          {runbook.name}
        </h3>
        <p className="mt-1 text-sm text-gray-500 line-clamp-2">{runbook.description}</p>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <Badge variant={CATEGORY_COLORS[runbook.category] ?? 'muted'}>
          {runbook.category}
        </Badge>
        {runbook.estimatedDurationSec && (
          <span className="flex items-center gap-1 text-xs text-gray-400">
            <Clock className="h-3 w-3" />
            ~{runbook.estimatedDurationSec < 60
              ? `${runbook.estimatedDurationSec}s`
              : `${Math.round(runbook.estimatedDurationSec / 60)}m`}
          </span>
        )}
      </div>
    </Link>
  );
}
