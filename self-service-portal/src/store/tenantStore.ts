import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Tenant } from '../types';

interface TenantState {
  currentTenant: Tenant | null;
  tenants: Tenant[];
  setCurrentTenant: (t: Tenant | null) => void;
  setTenants: (list: Tenant[]) => void;
  upsertTenant: (t: Tenant) => void;
  deleteTenant: (id: string) => void;
}

export const useTenantStore = create<TenantState>()(
  persist(
    (set) => ({
      currentTenant: null,
      tenants: [],
      setCurrentTenant: (t) => set({ currentTenant: t }),
      setTenants: (list) => set({ tenants: list }),
      upsertTenant: (t) =>
        set((s) => ({
          tenants: s.tenants.some((x) => x.id === t.id)
            ? s.tenants.map((x) => (x.id === t.id ? t : x))
            : [...s.tenants, t],
        })),
      deleteTenant: (id) =>
        set((s) => ({ tenants: s.tenants.filter((x) => x.id !== id) })),
    }),
    { name: 'tenant-store' }
  )
);
