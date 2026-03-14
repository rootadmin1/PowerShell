import { useState } from 'react';
import { Button } from '../ui/Button';
import { Input, Textarea, Select, Checkbox } from '../ui/Input';
import type { Runbook, RunbookParameter } from '../../types';

interface Props {
  runbook: Runbook;
  onSubmit: (params: Record<string, unknown>) => void;
  loading?: boolean;
}

function buildInitialValues(params: RunbookParameter[]): Record<string, unknown> {
  return Object.fromEntries(
    params.map((p) => [p.name, p.defaultValue ?? (p.type === 'boolean' ? false : '')])
  );
}

export function RunbookForm({ runbook, onSubmit, loading = false }: Props) {
  const [values, setValues] = useState<Record<string, unknown>>(
    buildInitialValues(runbook.parameters)
  );
  const [errors, setErrors] = useState<Record<string, string>>({});

  function set(name: string, value: unknown) {
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((e) => ({ ...e, [name]: '' }));
  }

  function validate(): boolean {
    const newErrors: Record<string, string> = {};
    for (const p of runbook.parameters) {
      if (p.required && !values[p.name] && values[p.name] !== false) {
        newErrors[p.name] = `${p.label} is required`;
      }
      if (p.validation?.pattern && typeof values[p.name] === 'string') {
        const re = new RegExp(p.validation.pattern);
        if (!re.test(values[p.name] as string)) {
          newErrors[p.name] = p.validation.message ?? 'Invalid format';
        }
      }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (validate()) onSubmit(values);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 px-6 py-5">
      {runbook.parameters.map((p) => {
        const value = values[p.name];
        const error = errors[p.name];

        if (p.type === 'boolean') {
          return (
            <Checkbox
              key={p.name}
              id={p.name}
              label={p.label}
              hint={p.description}
              checked={Boolean(value)}
              onChange={(e) => set(p.name, e.target.checked)}
            />
          );
        }

        if (p.type === 'select' && p.options) {
          return (
            <Select
              key={p.name}
              id={p.name}
              label={p.label}
              options={p.options}
              placeholder={p.placeholder ?? '-- Select --'}
              required={p.required}
              value={String(value)}
              onChange={(e) => set(p.name, e.target.value)}
              error={error}
              hint={p.description}
            />
          );
        }

        if (p.type === 'textarea') {
          return (
            <Textarea
              key={p.name}
              id={p.name}
              label={p.label}
              placeholder={p.placeholder}
              required={p.required}
              value={String(value)}
              onChange={(e) => set(p.name, e.target.value)}
              error={error}
              hint={p.description}
            />
          );
        }

        return (
          <Input
            key={p.name}
            id={p.name}
            label={p.label}
            type={p.type === 'number' ? 'number' : 'text'}
            placeholder={p.placeholder}
            required={p.required}
            value={String(value)}
            onChange={(e) =>
              set(p.name, p.type === 'number' ? Number(e.target.value) : e.target.value)
            }
            error={error}
            hint={p.description}
            min={p.validation?.min}
            max={p.validation?.max}
          />
        );
      })}

      {runbook.parameters.length === 0 && (
        <p className="text-sm text-gray-500 italic">
          This runbook has no parameters. Click Run to execute it.
        </p>
      )}

      <div className="flex justify-end gap-3 pt-2">
        <Button type="submit" loading={loading} size="md">
          Run Runbook
        </Button>
      </div>
    </form>
  );
}
