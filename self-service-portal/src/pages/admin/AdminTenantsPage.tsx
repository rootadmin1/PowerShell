import { useState } from 'react';
import { Plus, Pencil, Trash2, Building2, ExternalLink } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { useTenantStore } from '../../store/tenantStore';
import type { Tenant } from '../../types';

function TenantForm({
  initial,
  onSave,
  onCancel,
}: {
  initial?: Partial<Tenant>;
  onSave: (data: Omit<Tenant, 'id' | 'createdAt'>) => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState({
    displayName:        initial?.displayName        ?? '',
    tenantId:           initial?.tenantId           ?? '',
    functionAppBaseUrl: initial?.functionAppBaseUrl ?? '',
    logoUrl:            initial?.logoUrl            ?? '',
    isActive:           initial?.isActive           ?? true,
  });

  const set = (k: string, v: string | boolean) => setForm((f) => ({ ...f, [k]: v }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    onSave(form);
  }

  return (
    <form onSubmit={submit} className="px-6 py-5 space-y-4">
      <Input
        label="Display Name"
        required
        value={form.displayName}
        onChange={(e) => set('displayName', e.target.value)}
        placeholder="Contoso Ltd"
      />
      <Input
        label="Azure AD Tenant ID"
        required
        value={form.tenantId}
        onChange={(e) => set('tenantId', e.target.value)}
        placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
        hint="Found in Azure Portal → Azure Active Directory → Overview"
      />
      <Input
        label="Function App Base URL"
        required
        value={form.functionAppBaseUrl}
        onChange={(e) => set('functionAppBaseUrl', e.target.value)}
        placeholder="https://my-selfservice.azurewebsites.net"
        hint="Base URL of the Azure Function App for this tenant"
      />
      <Input
        label="Logo URL (optional)"
        value={form.logoUrl}
        onChange={(e) => set('logoUrl', e.target.value)}
        placeholder="https://cdn.example.com/logo.png"
      />
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="isActive"
          checked={form.isActive}
          onChange={(e) => set('isActive', e.target.checked)}
          className="h-4 w-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500"
        />
        <label htmlFor="isActive" className="text-sm text-gray-700">
          Tenant is active
        </label>
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <Button variant="secondary" type="button" onClick={onCancel}>Cancel</Button>
        <Button type="submit">Save Tenant</Button>
      </div>
    </form>
  );
}

export function AdminTenantsPage() {
  const { tenants, upsertTenant, deleteTenant } = useTenantStore();
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Tenant | null>(null);

  function openCreate() { setEditing(null); setShowModal(true); }
  function openEdit(t: Tenant) { setEditing(t); setShowModal(true); }

  function handleSave(data: Omit<Tenant, 'id' | 'createdAt'>) {
    const tenant: Tenant = {
      ...data,
      id: editing?.id ?? `t-${Date.now()}`,
      createdAt: editing?.createdAt ?? new Date().toISOString(),
    };
    upsertTenant(tenant);
    setShowModal(false);
  }

  function handleDelete(id: string) {
    if (confirm('Delete this tenant? This cannot be undone.')) {
      deleteTenant(id);
    }
  }

  return (
    <div>
      <PageHeader
        title="Tenants"
        description="Manage Azure AD tenants connected to this portal"
        actions={
          <Button icon={<Plus className="h-4 w-4" />} onClick={openCreate}>
            Add Tenant
          </Button>
        }
      />

      <div className="p-8">
        <Card>
          {tenants.length === 0 ? (
            <div className="py-16 text-center">
              <Building2 className="mx-auto h-12 w-12 text-gray-300 mb-3" />
              <p className="text-gray-500">No tenants configured yet.</p>
              <Button className="mt-4" onClick={openCreate} icon={<Plus className="h-4 w-4" />}>
                Add your first tenant
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-100">
                <thead className="bg-gray-50">
                  <tr>
                    {['Tenant', 'Azure AD ID', 'Function App', 'Status', ''].map((h) => (
                      <th key={h} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 bg-white">
                  {tenants.map((t) => (
                    <tr key={t.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <Building2 className="h-5 w-5 text-gray-400" />
                          <span className="font-medium text-gray-900">{t.displayName}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <code className="text-xs bg-gray-100 px-2 py-0.5 rounded text-gray-700">
                          {t.tenantId}
                        </code>
                      </td>
                      <td className="px-6 py-4">
                        <a
                          href={t.functionAppBaseUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-sm text-brand-600 hover:underline"
                        >
                          {new URL(t.functionAppBaseUrl).hostname}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant={t.isActive ? 'success' : 'danger'}>
                          {t.isActive ? 'Active' : 'Disabled'}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button variant="ghost" size="sm" icon={<Pencil className="h-4 w-4" />} onClick={() => openEdit(t)}>
                            Edit
                          </Button>
                          <Button variant="ghost" size="sm" icon={<Trash2 className="h-4 w-4 text-red-500" />} onClick={() => handleDelete(t.id)}>
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>

      <Modal
        open={showModal}
        onClose={() => setShowModal(false)}
        title={editing ? 'Edit Tenant' : 'Add Tenant'}
      >
        <TenantForm
          initial={editing ?? undefined}
          onSave={handleSave}
          onCancel={() => setShowModal(false)}
        />
      </Modal>
    </div>
  );
}
