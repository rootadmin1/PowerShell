import { BookOpen, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/layout/PageHeader';
import { Card, CardBody } from '../components/ui/Card';
import { RunbookCard } from '../components/runbook/RunbookCard';
import { JobStatusBadge } from '../components/job/JobStatusBadge';
import { useAuth } from '../auth/useAuth';
import { useTenantStore } from '../store/tenantStore';
import { MOCK_RUNBOOKS, MOCK_JOBS } from '../services/mockData';

function StatCard({ label, value, icon: Icon, color }: {
  label: string; value: number; icon: React.ElementType; color: string;
}) {
  return (
    <Card>
      <CardBody className="flex items-center gap-4">
        <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${color}`}>
          <Icon className="h-6 w-6" />
        </div>
        <div>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          <p className="text-sm text-gray-500">{label}</p>
        </div>
      </CardBody>
    </Card>
  );
}

export function DashboardPage() {
  const { profile } = useAuth();
  const { currentTenant } = useTenantStore();

  // Filter runbooks by user's group membership
  const accessibleRunbooks = MOCK_RUNBOOKS.filter((rb) =>
    rb.assignedGroupIds.some((gid) => profile?.groups.includes(gid))
  );

  const recentJobs = MOCK_JOBS.slice(0, 5);
  const completedCount = MOCK_JOBS.filter((j) => j.status === 'Completed').length;
  const failedCount    = MOCK_JOBS.filter((j) => j.status === 'Failed').length;
  const runningCount   = MOCK_JOBS.filter((j) => j.status === 'Running').length;

  return (
    <div>
      <PageHeader
        title={`Welcome, ${profile?.displayName?.split(' ')[0] ?? 'there'}`}
        description={`${currentTenant?.displayName ?? 'No tenant selected'} · Self-Service Portal`}
      />

      <div className="p-8 space-y-8">
        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="Available Runbooks" value={accessibleRunbooks.length}  icon={BookOpen}     color="bg-brand-50 text-brand-600" />
          <StatCard label="Completed Jobs"      value={completedCount}             icon={CheckCircle2} color="bg-green-50 text-green-600" />
          <StatCard label="Running Now"         value={runningCount}               icon={Clock}        color="bg-blue-50 text-blue-600" />
          <StatCard label="Failed Jobs"         value={failedCount}                icon={XCircle}      color="bg-red-50 text-red-600" />
        </div>

        {/* Quick access runbooks */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-gray-900">Quick Access</h2>
            <Link to="/runbooks" className="text-sm text-brand-600 hover:text-brand-700">
              View all →
            </Link>
          </div>
          {accessibleRunbooks.length === 0 ? (
            <Card>
              <CardBody>
                <p className="text-sm text-gray-500 text-center py-4">
                  No runbooks are assigned to your groups yet.
                </p>
              </CardBody>
            </Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {accessibleRunbooks.slice(0, 6).map((rb) => (
                <RunbookCard key={rb.id} runbook={rb} />
              ))}
            </div>
          )}
        </div>

        {/* Recent jobs */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-gray-900">Recent Jobs</h2>
            <Link to="/history" className="text-sm text-brand-600 hover:text-brand-700">
              View all →
            </Link>
          </div>
          <Card>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-100">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Runbook</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Started</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {recentJobs.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="px-6 py-6 text-center text-sm text-gray-400">
                        No jobs yet
                      </td>
                    </tr>
                  ) : (
                    recentJobs.map((job) => (
                      <tr key={job.id} className="hover:bg-gray-50">
                        <td className="px-6 py-3 text-sm font-medium text-gray-900">{job.runbookName}</td>
                        <td className="px-6 py-3"><JobStatusBadge status={job.status} /></td>
                        <td className="px-6 py-3 text-sm text-gray-500">
                          {job.startedAt ? new Date(job.startedAt).toLocaleString() : '—'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
