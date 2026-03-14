import { useState } from 'react';
import { Search, ChevronDown, ChevronUp } from 'lucide-react';
import { PageHeader } from '../components/layout/PageHeader';
import { Card } from '../components/ui/Card';
import { JobStatusBadge } from '../components/job/JobStatusBadge';
import { JobOutputLog } from '../components/job/JobOutputLog';
import { Badge } from '../components/ui/Badge';
import { MOCK_JOBS } from '../services/mockData';
import type { JobStatus } from '../types';

const STATUS_FILTERS: Array<JobStatus | 'All'> = ['All', 'Running', 'Completed', 'Failed', 'Queued', 'Cancelled'];

export function JobHistoryPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<JobStatus | 'All'>('All');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = MOCK_JOBS.filter((j) => {
    const matchesSearch = j.runbookName.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'All' || j.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  function toggle(id: string) {
    setExpandedId((prev) => (prev === id ? null : id));
  }

  return (
    <div>
      <PageHeader
        title="Job History"
        description="All runbook executions across your tenants"
      />

      <div className="p-8 space-y-5">
        {/* Filters */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative max-w-xs w-full">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search jobs..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="block w-full rounded-lg border border-gray-300 bg-white py-2 pl-9 pr-3 text-sm
                         focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {STATUS_FILTERS.map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  statusFilter === s
                    ? 'bg-brand-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Job list */}
        <Card>
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-sm text-gray-400">No jobs found</div>
          ) : (
            <div className="divide-y divide-gray-100">
              {filtered.map((job) => (
                <div key={job.id}>
                  <button
                    className="w-full flex items-center gap-4 px-6 py-4 hover:bg-gray-50 transition-colors text-left"
                    onClick={() => toggle(job.id)}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3">
                        <span className="font-medium text-gray-900 truncate">
                          {job.runbookName}
                        </span>
                        <JobStatusBadge status={job.status} />
                      </div>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {job.requestedByDisplayName} ·{' '}
                        {job.startedAt
                          ? new Date(job.startedAt).toLocaleString()
                          : new Date(job.createdAt).toLocaleString()}
                        {job.completedAt && (
                          <> · {Math.round((new Date(job.completedAt).getTime() - new Date(job.startedAt!).getTime()) / 1000)}s</>
                        )}
                      </p>
                    </div>
                    <div className="shrink-0 text-gray-400">
                      {expandedId === job.id ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </div>
                  </button>

                  {expandedId === job.id && (
                    <div className="px-6 pb-5 space-y-4 bg-gray-50 border-t border-gray-100">
                      {/* Parameters */}
                      <div>
                        <p className="text-xs font-medium text-gray-500 mb-2 mt-4 uppercase tracking-wide">
                          Parameters
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {Object.entries(job.parameters).map(([k, v]) => (
                            <Badge key={k} variant="muted">
                              {k}: {String(v)}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      {/* Output */}
                      <div>
                        <p className="text-xs font-medium text-gray-500 mb-2 uppercase tracking-wide">
                          Output
                        </p>
                        <JobOutputLog output={job.output} />
                      </div>

                      {job.errorMessage && (
                        <div className="rounded-lg bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-700">
                          {job.errorMessage}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
