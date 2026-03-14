/**
 * API service for calling Azure Function Apps.
 *
 * Each tenant has its own Function App base URL. All PowerShell runbooks are
 * exposed as HTTP-triggered Azure Functions behind that base URL.
 *
 * Expected Function App conventions:
 *   POST  {baseUrl}/api/runbook/invoke   – invoke a runbook
 *   GET   {baseUrl}/api/runbook/jobs     – list jobs for caller
 *   GET   {baseUrl}/api/runbook/jobs/{id} – get job details + output
 *
 * The admin endpoints (runbook CRUD, group assignments) can live in a separate
 * admin Function App or in the same one with role-based authorization.
 */

import type { Job, Runbook, Group, Tenant } from '../types';

type TokenProvider = () => Promise<string>;

async function request<T>(
  method: string,
  url: string,
  getToken: TokenProvider,
  body?: unknown
): Promise<T> {
  const token = await getToken();
  const res = await fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`${method} ${url} → ${res.status}: ${text}`);
  }

  // 204 No Content
  if (res.status === 204) return undefined as unknown as T;
  return res.json() as Promise<T>;
}

// ─── Admin API (global / platform-level) ─────────────────────────────────────
// These endpoints manage tenants, runbooks, and group assignments.
// In production, back these with a dedicated admin Function App.

const ADMIN_BASE = import.meta.env.VITE_ADMIN_API_BASE ?? 'http://localhost:7071/api';

export const adminApi = {
  // Tenants
  getTenants: (t: TokenProvider) =>
    request<Tenant[]>('GET', `${ADMIN_BASE}/tenants`, t),
  createTenant: (t: TokenProvider, data: Omit<Tenant, 'id' | 'createdAt'>) =>
    request<Tenant>('POST', `${ADMIN_BASE}/tenants`, t, data),
  updateTenant: (t: TokenProvider, id: string, data: Partial<Tenant>) =>
    request<Tenant>('PATCH', `${ADMIN_BASE}/tenants/${id}`, t, data),
  deleteTenant: (t: TokenProvider, id: string) =>
    request<void>('DELETE', `${ADMIN_BASE}/tenants/${id}`, t),

  // Groups (resolved from Azure AD per tenant)
  getGroups: (t: TokenProvider, tenantId: string) =>
    request<Group[]>('GET', `${ADMIN_BASE}/tenants/${tenantId}/groups`, t),

  // Runbooks
  getRunbooks: (t: TokenProvider, tenantId: string) =>
    request<Runbook[]>('GET', `${ADMIN_BASE}/tenants/${tenantId}/runbooks`, t),
  createRunbook: (t: TokenProvider, tenantId: string, data: Omit<Runbook, 'id' | 'createdAt' | 'updatedAt'>) =>
    request<Runbook>('POST', `${ADMIN_BASE}/tenants/${tenantId}/runbooks`, t, data),
  updateRunbook: (t: TokenProvider, tenantId: string, id: string, data: Partial<Runbook>) =>
    request<Runbook>('PATCH', `${ADMIN_BASE}/tenants/${tenantId}/runbooks/${id}`, t, data),
  deleteRunbook: (t: TokenProvider, tenantId: string, id: string) =>
    request<void>('DELETE', `${ADMIN_BASE}/tenants/${tenantId}/runbooks/${id}`, t),

  // Group assignment on a runbook
  assignGroups: (t: TokenProvider, tenantId: string, runbookId: string, groupIds: string[]) =>
    request<Runbook>('PUT', `${ADMIN_BASE}/tenants/${tenantId}/runbooks/${runbookId}/groups`, t, { groupIds }),
};

// ─── User API (per-tenant Function App) ──────────────────────────────────────

export function tenantApi(baseUrl: string) {
  const base = baseUrl.replace(/\/$/, '');

  return {
    /** Invoke a runbook – returns immediately with a job ID (async pattern) */
    invokeRunbook: (t: TokenProvider, functionName: string, params: Record<string, unknown>) =>
      request<{ jobId: string }>('POST', `${base}/api/invoke/${functionName}`, t, params),

    /** List all jobs for the current user */
    listJobs: (t: TokenProvider) =>
      request<Job[]>('GET', `${base}/api/jobs`, t),

    /** Poll a single job */
    getJob: (t: TokenProvider, jobId: string) =>
      request<Job>('GET', `${base}/api/jobs/${jobId}`, t),

    /** Cancel a running job */
    cancelJob: (t: TokenProvider, jobId: string) =>
      request<void>('POST', `${base}/api/jobs/${jobId}/cancel`, t),
  };
}
