// ─── Tenant ──────────────────────────────────────────────────────────────────

export interface Tenant {
  id: string;
  displayName: string;
  tenantId: string;          // Azure AD tenant GUID
  functionAppBaseUrl: string; // Azure Function App base URL for this tenant
  logoUrl?: string;
  isActive: boolean;
  createdAt: string;
}

// ─── Group ────────────────────────────────────────────────────────────────────

export interface Group {
  id: string;
  displayName: string;
  objectId: string;          // Azure AD group object ID
  tenantId: string;
}

// ─── Runbook parameter definition ────────────────────────────────────────────

export type ParameterType =
  | 'string'
  | 'number'
  | 'boolean'
  | 'select'
  | 'multiselect'
  | 'textarea';

export interface RunbookParameter {
  name: string;
  label: string;
  type: ParameterType;
  required: boolean;
  defaultValue?: string | number | boolean;
  placeholder?: string;
  description?: string;
  options?: Array<{ label: string; value: string }>; // for select / multiselect
  validation?: {
    min?: number;
    max?: number;
    pattern?: string;
    message?: string;
  };
}

// ─── Runbook ──────────────────────────────────────────────────────────────────

export type RunbookCategory =
  | 'User Management'
  | 'Group Management'
  | 'Device Management'
  | 'License Management'
  | 'Security'
  | 'Reporting'
  | 'Other';

export interface Runbook {
  id: string;
  name: string;
  description: string;
  category: RunbookCategory;
  iconName: string;          // lucide icon name
  functionName: string;      // Azure Function name to invoke
  parameters: RunbookParameter[];
  assignedGroupIds: string[]; // only members of these groups can run this
  isActive: boolean;
  estimatedDurationSec?: number;
  tenantId: string;
  createdAt: string;
  updatedAt: string;
}

// ─── Job ──────────────────────────────────────────────────────────────────────

export type JobStatus = 'Queued' | 'Running' | 'Completed' | 'Failed' | 'Cancelled';

export interface JobOutput {
  timestamp: string;
  level: 'Info' | 'Warning' | 'Error' | 'Verbose';
  message: string;
}

export interface Job {
  id: string;
  runbookId: string;
  runbookName: string;
  tenantId: string;
  requestedBy: string;       // UPN of requester
  requestedByDisplayName: string;
  status: JobStatus;
  parameters: Record<string, unknown>;
  output: JobOutput[];
  startedAt?: string;
  completedAt?: string;
  createdAt: string;
  errorMessage?: string;
}

// ─── Auth / User ──────────────────────────────────────────────────────────────

export interface UserProfile {
  oid: string;               // Azure AD object ID
  upn: string;
  displayName: string;
  tenantId: string;
  groups: string[];          // group object IDs the user belongs to
  isAdmin: boolean;
}
