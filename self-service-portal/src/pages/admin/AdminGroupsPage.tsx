import { useState } from 'react';
import { Users, RefreshCw, Shield } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card, CardBody } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { MOCK_GROUPS, MOCK_RUNBOOKS } from '../../services/mockData';

export function AdminGroupsPage() {
  const [syncing, setSyncing] = useState(false);

  async function syncGroups() {
    setSyncing(true);
    // In production: call Graph API to fetch groups from each tenant's Azure AD
    await new Promise((r) => setTimeout(r, 1500));
    setSyncing(false);
  }

  return (
    <div>
      <PageHeader
        title="Groups"
        description="Azure AD groups used to control runbook access"
        actions={
          <Button
            variant="secondary"
            icon={<RefreshCw className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`} />}
            onClick={syncGroups}
            loading={syncing}
          >
            Sync from Azure AD
          </Button>
        }
      />

      <div className="p-8 space-y-6">
        <div className="rounded-lg border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-800 flex items-start gap-2">
          <Shield className="h-4 w-4 mt-0.5 shrink-0" />
          <div>
            <strong>How group-based access works:</strong> Groups are synced from Azure AD via
            Microsoft Graph. When a user logs in, their group memberships are resolved and compared
            against each runbook's assigned groups. Users only see and can run runbooks where they
            are a member of at least one assigned group.
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {MOCK_GROUPS.map((group) => {
            const assignedRunbooks = MOCK_RUNBOOKS.filter((rb) =>
              rb.assignedGroupIds.includes(group.id)
            );
            return (
              <Card key={group.id}>
                <CardBody>
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-600 shrink-0">
                      <Users className="h-5 w-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-gray-900 truncate">{group.displayName}</h3>
                      <code className="text-xs text-gray-400">{group.objectId}</code>
                    </div>
                  </div>

                  <div className="mt-4">
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
                      Runbooks ({assignedRunbooks.length})
                    </p>
                    {assignedRunbooks.length === 0 ? (
                      <p className="text-xs text-gray-400 italic">No runbooks assigned</p>
                    ) : (
                      <div className="flex flex-wrap gap-1">
                        {assignedRunbooks.map((rb) => (
                          <Badge key={rb.id} variant="default">
                            {rb.name}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </CardBody>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
