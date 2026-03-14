import { NavLink } from 'react-router-dom';
import { clsx } from 'clsx';
import {
  LayoutDashboard,
  BookOpen,
  History,
  Settings,
  Users,
  Building2,
  LogOut,
  ChevronDown,
} from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../../auth/useAuth';
import { useTenantStore } from '../../store/tenantStore';

const NAV_ITEMS = [
  { to: '/',          label: 'Dashboard',    icon: LayoutDashboard },
  { to: '/runbooks',  label: 'Runbooks',     icon: BookOpen },
  { to: '/history',   label: 'Job History',  icon: History },
];

const ADMIN_ITEMS = [
  { to: '/admin/tenants',  label: 'Tenants',  icon: Building2 },
  { to: '/admin/runbooks', label: 'Runbooks', icon: BookOpen },
  { to: '/admin/groups',   label: 'Groups',   icon: Users },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export function Sidebar() {
  const { profile, logout } = useAuth();
  const { currentTenant, tenants, setCurrentTenant } = useTenantStore();
  const [tenantOpen, setTenantOpen] = useState(false);

  return (
    <aside className="flex h-screen w-64 flex-col border-r border-gray-200 bg-white">
      {/* Logo */}
      <div className="flex h-16 items-center gap-3 border-b border-gray-100 px-5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white font-bold text-sm">
          SS
        </div>
        <span className="font-semibold text-gray-900">Self-Service</span>
      </div>

      {/* Tenant switcher */}
      <div className="border-b border-gray-100 px-3 py-3">
        <button
          onClick={() => setTenantOpen((v) => !v)}
          className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm hover:bg-gray-50 transition-colors"
        >
          <div className="flex items-center gap-2 min-w-0">
            <Building2 className="h-4 w-4 text-gray-400 shrink-0" />
            <span className="truncate font-medium text-gray-700">
              {currentTenant?.displayName ?? 'Select tenant'}
            </span>
          </div>
          <ChevronDown
            className={clsx(
              'h-4 w-4 text-gray-400 shrink-0 transition-transform',
              tenantOpen && 'rotate-180'
            )}
          />
        </button>
        {tenantOpen && (
          <div className="mt-1 rounded-lg border border-gray-100 bg-white shadow-sm">
            {tenants.map((t) => (
              <button
                key={t.id}
                onClick={() => {
                  setCurrentTenant(t);
                  setTenantOpen(false);
                }}
                className={clsx(
                  'flex w-full items-center gap-2 px-3 py-2 text-sm transition-colors first:rounded-t-lg last:rounded-b-lg',
                  currentTenant?.id === t.id
                    ? 'bg-brand-50 text-brand-700 font-medium'
                    : 'text-gray-700 hover:bg-gray-50'
                )}
              >
                <span className="truncate">{t.displayName}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-brand-50 text-brand-700'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              )
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            {label}
          </NavLink>
        ))}

        {/* Admin section */}
        {profile?.isAdmin && (
          <>
            <div className="pt-4 pb-1">
              <p className="px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
                Administration
              </p>
            </div>
            {ADMIN_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  clsx(
                    'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  )
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                {label}
              </NavLink>
            ))}
          </>
        )}
      </nav>

      {/* User footer */}
      <div className="border-t border-gray-100 px-3 py-3">
        <div className="flex items-center gap-3 rounded-lg px-3 py-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-brand-700 text-sm font-semibold shrink-0">
            {profile?.displayName?.[0]?.toUpperCase() ?? '?'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-gray-900">
              {profile?.displayName ?? 'Loading...'}
            </p>
            <p className="truncate text-xs text-gray-500">{profile?.upn}</p>
          </div>
          <button
            onClick={logout}
            title="Sign out"
            className="rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
