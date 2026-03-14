import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Clock, Users, Play } from 'lucide-react';
import { PageHeader } from '../components/layout/PageHeader';
import { Card, CardHeader, CardBody } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { RunbookForm } from '../components/runbook/RunbookForm';
import { RunbookIcon } from '../components/runbook/RunbookIcon';
import { JobOutputLog } from '../components/job/JobOutputLog';
import { JobStatusBadge } from '../components/job/JobStatusBadge';
import { useAuth } from '../auth/useAuth';
import { MOCK_RUNBOOKS, MOCK_GROUPS } from '../services/mockData';
import type { Job } from '../types';

export function RunbookDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { profile } = useAuth();

  const runbook = MOCK_RUNBOOKS.find((r) => r.id === id);

  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [currentJob, setCurrentJob] = useState<Job | null>(null);
  const [showJobModal, setShowJobModal] = useState(false);

  if (!runbook) {
    return (
      <div className="p-8 text-center">
        <p className="text-gray-500">Runbook not found.</p>
        <Link to="/runbooks" className="mt-2 inline-block text-sm text-brand-600">
          Back to runbooks
        </Link>
      </div>
    );
  }

  // Check access
  const hasAccess = runbook.assignedGroupIds.some((gid) => profile?.groups.includes(gid));

  const assignedGroups = MOCK_GROUPS.filter((g) =>
    runbook.assignedGroupIds.includes(g.id)
  );

  async function handleRunbook(params: Record<string, unknown>) {
    setSubmitting(true);
    setShowForm(false);

    // Simulate job creation + polling
    const mockJob: Job = {
      id: `job-${Date.now()}`,
      runbookId: runbook!.id,
      runbookName: runbook!.name,
      tenantId: 't1',
      requestedBy: profile?.upn ?? 'unknown',
      requestedByDisplayName: profile?.displayName ?? 'Unknown',
      status: 'Running',
      parameters: params,
      output: [
        {
          timestamp: new Date().toISOString(),
          level: 'Info',
          message: `Starting ${runbook!.name}...`,
        },
      ],
      startedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };

    setCurrentJob(mockJob);
    setShowJobModal(true);

    // Simulate progress
    await new Promise((r) => setTimeout(r, 1500));
    setCurrentJob((j) =>
      j
        ? {
            ...j,
            output: [
              ...j.output,
              { timestamp: new Date().toISOString(), level: 'Info', message: 'Processing...' },
            ],
          }
        : j
    );
    await new Promise((r) => setTimeout(r, 1500));
    setCurrentJob((j) =>
      j
        ? {
            ...j,
            status: 'Completed',
            completedAt: new Date().toISOString(),
            output: [
              ...j.output,
              {
                timestamp: new Date().toISOString(),
                level: 'Info',
                message: `${runbook!.name} completed successfully.`,
              },
            ],
          }
        : j
    );
    setSubmitting(false);
  }

  return (
    <div>
      <PageHeader
        title={runbook.name}
        description={runbook.description}
        actions={
          <Link
            to="/runbooks"
            className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Link>
        }
      />

      <div className="p-8 grid gap-6 lg:grid-cols-3">
        {/* Main card */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <RunbookIcon name={runbook.iconName} className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="font-semibold text-gray-900">{runbook.name}</h2>
                  <Badge variant="default">{runbook.category}</Badge>
                </div>
              </div>
            </CardHeader>
            <CardBody>
              <p className="text-sm text-gray-600">{runbook.description}</p>

              <div className="mt-6 grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2 text-gray-500">
                  <Clock className="h-4 w-4" />
                  <span>
                    Est.{' '}
                    {runbook.estimatedDurationSec
                      ? runbook.estimatedDurationSec < 60
                        ? `${runbook.estimatedDurationSec}s`
                        : `${Math.round(runbook.estimatedDurationSec / 60)} min`
                      : 'unknown'}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-gray-500">
                  <Users className="h-4 w-4" />
                  <span>{runbook.parameters.length} parameter{runbook.parameters.length !== 1 ? 's' : ''}</span>
                </div>
              </div>

              <div className="mt-6 flex gap-3">
                {hasAccess ? (
                  <Button icon={<Play className="h-4 w-4" />} onClick={() => setShowForm(true)}>
                    Run Runbook
                  </Button>
                ) : (
                  <p className="text-sm text-red-600">
                    You do not have permission to run this runbook.
                  </p>
                )}
              </div>
            </CardBody>
          </Card>

          {/* Parameters preview */}
          {runbook.parameters.length > 0 && (
            <Card>
              <CardHeader>
                <h3 className="font-medium text-gray-900">Parameters</h3>
              </CardHeader>
              <div className="divide-y divide-gray-50">
                {runbook.parameters.map((p) => (
                  <div key={p.name} className="px-6 py-3 flex items-start gap-4">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-800">{p.label}</p>
                      {p.description && (
                        <p className="text-xs text-gray-500">{p.description}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="muted">{p.type}</Badge>
                      {p.required && <Badge variant="warning">required</Badge>}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>

        {/* Sidebar info */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <h3 className="text-sm font-medium text-gray-900">Access Groups</h3>
            </CardHeader>
            <CardBody className="space-y-2">
              {assignedGroups.length === 0 ? (
                <p className="text-sm text-gray-400 italic">No groups assigned</p>
              ) : (
                assignedGroups.map((g) => (
                  <div key={g.id} className="flex items-center gap-2 text-sm">
                    <Users className="h-4 w-4 text-gray-400" />
                    <span className="text-gray-700">{g.displayName}</span>
                    {profile?.groups.includes(g.id) && (
                      <Badge variant="success" className="ml-auto">You</Badge>
                    )}
                  </div>
                ))
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <h3 className="text-sm font-medium text-gray-900">Details</h3>
            </CardHeader>
            <CardBody className="space-y-2 text-sm text-gray-600">
              <div className="flex justify-between">
                <span className="text-gray-400">Function</span>
                <code className="text-xs bg-gray-100 px-1 rounded">{runbook.functionName}</code>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Updated</span>
                <span>{new Date(runbook.updatedAt).toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Status</span>
                <Badge variant={runbook.isActive ? 'success' : 'danger'}>
                  {runbook.isActive ? 'Active' : 'Disabled'}
                </Badge>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>

      {/* Run form modal */}
      <Modal
        open={showForm}
        onClose={() => setShowForm(false)}
        title={`Run: ${runbook.name}`}
        size="md"
      >
        <RunbookForm runbook={runbook} onSubmit={handleRunbook} loading={submitting} />
      </Modal>

      {/* Job output modal */}
      {currentJob && (
        <Modal
          open={showJobModal}
          onClose={() => setShowJobModal(false)}
          title="Job Output"
          size="lg"
        >
          <div className="px-6 py-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">{currentJob.runbookName}</p>
                <p className="text-xs text-gray-400">Job ID: {currentJob.id}</p>
              </div>
              <JobStatusBadge status={currentJob.status} />
            </div>
            <JobOutputLog output={currentJob.output} />
            {currentJob.status === 'Completed' && (
              <div className="flex justify-end gap-3">
                <Button
                  variant="secondary"
                  onClick={() => { setShowJobModal(false); navigate('/history'); }}
                >
                  View in History
                </Button>
                <Button onClick={() => setShowJobModal(false)}>Done</Button>
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
