import { Save } from 'lucide-react';
import { useState } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

export function AdminSettingsPage() {
  const [saved, setSaved] = useState(false);
  const [config, setConfig] = useState({
    clientId:          import.meta.env.VITE_AZURE_CLIENT_ID ?? '',
    adminApiBase:      import.meta.env.VITE_ADMIN_API_BASE  ?? '',
    functionAppScope:  import.meta.env.VITE_FUNCTION_APP_SCOPE ?? '',
    maxJobHistoryDays: '30',
  });

  const set = (k: string, v: string) => setConfig((c) => ({ ...c, [k]: v }));

  function save(e: React.FormEvent) {
    e.preventDefault();
    // In production: persist to backend / Azure App Config
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div>
      <PageHeader title="Settings" description="Portal-wide configuration" />
      <div className="p-8 space-y-6 max-w-2xl">
        <form onSubmit={save} className="space-y-6">
          {/* Azure AD */}
          <Card>
            <CardHeader>
              <h2 className="font-medium text-gray-900">Azure AD Configuration</h2>
            </CardHeader>
            <CardBody className="space-y-4">
              <Input
                label="App Registration Client ID"
                value={config.clientId}
                onChange={(e) => set('clientId', e.target.value)}
                placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                hint="The client ID of your multi-tenant App Registration"
              />
              <Input
                label="Function App Scope"
                value={config.functionAppScope}
                onChange={(e) => set('functionAppScope', e.target.value)}
                placeholder="api://xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx/.default"
                hint="OAuth2 scope used to acquire tokens for Function App calls"
              />
            </CardBody>
          </Card>

          {/* API */}
          <Card>
            <CardHeader>
              <h2 className="font-medium text-gray-900">Admin API</h2>
            </CardHeader>
            <CardBody className="space-y-4">
              <Input
                label="Admin Function App Base URL"
                value={config.adminApiBase}
                onChange={(e) => set('adminApiBase', e.target.value)}
                placeholder="https://selfservice-admin.azurewebsites.net/api"
                hint="The Function App that manages tenants, runbooks, and group assignments"
              />
            </CardBody>
          </Card>

          {/* Portal */}
          <Card>
            <CardHeader>
              <h2 className="font-medium text-gray-900">Portal Settings</h2>
            </CardHeader>
            <CardBody className="space-y-4">
              <Input
                label="Job History Retention (days)"
                type="number"
                value={config.maxJobHistoryDays}
                onChange={(e) => set('maxJobHistoryDays', e.target.value)}
                min={1}
                max={365}
              />
            </CardBody>
          </Card>

          <Button type="submit" icon={<Save className="h-4 w-4" />}>
            {saved ? 'Saved!' : 'Save Settings'}
          </Button>
        </form>
      </div>
    </div>
  );
}
