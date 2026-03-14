import { useState } from 'react';
import { Plus, Pencil, Trash2, BookOpen, Users, Power } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { Input, Select, Textarea } from '../../components/ui/Input';
import { RunbookIcon } from '../../components/runbook/RunbookIcon';
import { MOCK_RUNBOOKS, MOCK_GROUPS } from '../../services/mockData';
import type { Runbook, RunbookCategory } from '../../types';

const CATEGORIES: RunbookCategory[] = [
  'User Management', 'Group Management', 'Device Management',
  'License Management', 'Security', 'Reporting', 'Other',
];

const ICON_OPTIONS = [
  { label: 'Key', value: 'KeyRound' },
  { label: 'Add User', value: 'UserPlus' },
  { label: 'Disable User', value: 'UserX' },
  { label: 'Badge', value: 'BadgeCheck' },
  { label: 'Users', value: 'Users' },
  { label: 'Report', value: 'FileBarChart' },
  { label: 'Book', value: 'BookOpen' },
  { label: 'Shield', value: 'Shield' },
  { label: 'Laptop', value: 'Laptop' },
  { label: 'Settings', value: 'Cog' },
];

function RunbookFormModal({
  initial,
  onSave,
  onClose,
}: {
  initial?: Runbook;
  onSave: (data: Partial<Runbook>) => void;
  onClose: () => void;
}) {
  const [form, setForm] = useState({
    name:             initial?.name             ?? '',
    description:      initial?.description      ?? '',
    category:         initial?.category         ?? 'User Management',
    iconName:         initial?.iconName         ?? 'BookOpen',
    functionName:     initial?.functionName     ?? '',
    assignedGroupIds: initial?.assignedGroupIds ?? [] as string[],
    isActive:         initial?.isActive         ?? true,
  });

  const set = (k: string, v: unknown) => setForm((f) => ({ ...f, [k]: v }));

  function toggleGroup(id: string) {
    set(
      'assignedGroupIds',
      form.assignedGroupIds.includes(id)
        ? form.assignedGroupIds.filter((g) => g !== id)
        : [...form.assignedGroupIds, id]
    );
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    onSave(form);
  }

  return (
    <form onSubmit={submit} className="px-6 py-5 space-y-4 max-h-[70vh] overflow-y-auto">
      <Input
        label="Runbook Name"
        required
        value={form.name}
        onChange={(e) => set('name', e.target.value)}
        placeholder="Reset User Password"
      />
      <Textarea
        label="Description"
        required
        value={form.description}
        onChange={(e) => set('description', e.target.value)}
        placeholder="What does this runbook do?"
      />
      <div className="grid grid-cols-2 gap-4">
        <Select
          label="Category"
          required
          value={form.category}
          options={CATEGORIES.map((c) => ({ label: c, value: c }))}
          onChange={(e) => set('category', e.target.value)}
        />
        <Select
          label="Icon"
          value={form.iconName}
          options={ICON_OPTIONS}
          onChange={(e) => set('iconName', e.target.value)}
        />
      </div>
      <Input
        label="Azure Function Name"
        required
        value={form.functionName}
        onChange={(e) => set('functionName', e.target.value)}
        placeholder="Reset-UserPassword"
        hint="The HTTP-triggered function name in your Function App"
      />

      {/* Group assignment */}
      <div>
        <p className="text-sm font-medium text-gray-700 mb-2">
          Assign to Groups <span className="text-gray-400 font-normal">(required)</span>
        </p>
        <div className="rounded-lg border border-gray-200 divide-y divide-gray-100">
          {MOCK_GROUPS.map((g) => (
            <label key={g.id} className="flex items-center gap-3 px-4 py-2.5 cursor-pointer hover:bg-gray-50">
              <input
                type="checkbox"
                checked={form.assignedGroupIds.includes(g.id)}
                onChange={() => toggleGroup(g.id)}
                className="h-4 w-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500"
              />
              <Users className="h-4 w-4 text-gray-400" />
              <span className="text-sm text-gray-700">{g.displayName}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="rb-active"
          checked={form.isActive}
          onChange={(e) => set('isActive', e.target.checked)}
          className="h-4 w-4 rounded border-gray-300 text-brand-600"
        />
        <label htmlFor="rb-active" className="text-sm text-gray-700">Active</label>
      </div>

      <div className="flex justify-end gap-3 pt-2 border-t border-gray-100">
        <Button variant="secondary" type="button" onClick={onClose}>Cancel</Button>
        <Button type="submit">Save Runbook</Button>
      </div>
    </form>
  );
}

export function AdminRunbooksPage() {
  const [runbooks, setRunbooks] = useState<Runbook[]>(MOCK_RUNBOOKS);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Runbook | null>(null);

  function handleSave(data: Partial<Runbook>) {
    const now = new Date().toISOString();
    if (editing) {
      setRunbooks((list) =>
        list.map((r) => (r.id === editing.id ? { ...r, ...data, updatedAt: now } : r))
      );
    } else {
      const newRb: Runbook = {
        id: `rb-${Date.now()}`,
        tenantId: 't1',
        createdAt: now,
        updatedAt: now,
        parameters: [],
        ...(data as Omit<Runbook, 'id' | 'tenantId' | 'createdAt' | 'updatedAt' | 'parameters'>),
      };
      setRunbooks((list) => [...list, newRb]);
    }
    setShowModal(false);
  }

  function handleDelete(id: string) {
    if (confirm('Delete this runbook?')) {
      setRunbooks((list) => list.filter((r) => r.id !== id));
    }
  }

  function toggleActive(id: string) {
    setRunbooks((list) =>
      list.map((r) => (r.id === id ? { ...r, isActive: !r.isActive } : r))
    );
  }

  return (
    <div>
      <PageHeader
        title="Runbooks"
        description="Manage runbook definitions and group assignments"
        actions={
          <Button
            icon={<Plus className="h-4 w-4" />}
            onClick={() => { setEditing(null); setShowModal(true); }}
          >
            Add Runbook
          </Button>
        }
      />

      <div className="p-8">
        <Card>
          {runbooks.length === 0 ? (
            <div className="py-16 text-center">
              <BookOpen className="mx-auto h-12 w-12 text-gray-300 mb-3" />
              <p className="text-gray-500">No runbooks yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-100">
                <thead className="bg-gray-50">
                  <tr>
                    {['Runbook', 'Category', 'Function', 'Groups', 'Status', ''].map((h) => (
                      <th key={h} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 bg-white">
                  {runbooks.map((rb) => {
                    const groups = MOCK_GROUPS.filter((g) => rb.assignedGroupIds.includes(g.id));
                    return (
                      <tr key={rb.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="h-8 w-8 rounded-lg bg-brand-50 flex items-center justify-center text-brand-600">
                              <RunbookIcon name={rb.iconName} className="h-4 w-4" />
                            </div>
                            <span className="font-medium text-gray-900">{rb.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <Badge variant="muted">{rb.category}</Badge>
                        </td>
                        <td className="px-6 py-4">
                          <code className="text-xs bg-gray-100 px-2 py-0.5 rounded text-gray-700">
                            {rb.functionName}
                          </code>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex flex-wrap gap-1">
                            {groups.length === 0 ? (
                              <span className="text-xs text-red-500 italic">None assigned</span>
                            ) : (
                              groups.map((g) => (
                                <Badge key={g.id} variant="info">{g.displayName}</Badge>
                              ))
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <button
                            onClick={() => toggleActive(rb.id)}
                            title="Toggle active"
                          >
                            <Badge variant={rb.isActive ? 'success' : 'danger'}>
                              {rb.isActive ? 'Active' : 'Disabled'}
                            </Badge>
                          </button>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="ghost" size="sm"
                              icon={<Power className="h-4 w-4" />}
                              onClick={() => toggleActive(rb.id)}
                              title="Toggle"
                            />
                            <Button
                              variant="ghost" size="sm"
                              icon={<Pencil className="h-4 w-4" />}
                              onClick={() => { setEditing(rb); setShowModal(true); }}
                            >
                              Edit
                            </Button>
                            <Button
                              variant="ghost" size="sm"
                              icon={<Trash2 className="h-4 w-4 text-red-500" />}
                              onClick={() => handleDelete(rb.id)}
                            >
                              Delete
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>

      <Modal
        open={showModal}
        onClose={() => setShowModal(false)}
        title={editing ? 'Edit Runbook' : 'Add Runbook'}
        size="lg"
      >
        <RunbookFormModal
          initial={editing ?? undefined}
          onSave={handleSave}
          onClose={() => setShowModal(false)}
        />
      </Modal>
    </div>
  );
}
