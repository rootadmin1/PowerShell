import { useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { PageHeader } from '../components/layout/PageHeader';
import { RunbookCard } from '../components/runbook/RunbookCard';
import { useAuth } from '../auth/useAuth';
import { MOCK_RUNBOOKS } from '../services/mockData';
import type { RunbookCategory } from '../types';

export function RunbooksPage() {
  const { profile } = useAuth();
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<RunbookCategory | 'All'>('All');

  const accessible = MOCK_RUNBOOKS.filter((rb) =>
    rb.isActive &&
    rb.assignedGroupIds.some((gid) => profile?.groups.includes(gid))
  );

  const filtered = accessible.filter((rb) => {
    const matchesSearch =
      rb.name.toLowerCase().includes(search.toLowerCase()) ||
      rb.description.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = activeCategory === 'All' || rb.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const usedCategories = ['All', ...Array.from(new Set(accessible.map((r) => r.category)))] as const;

  return (
    <div>
      <PageHeader
        title="Runbooks"
        description={`${accessible.length} runbook${accessible.length !== 1 ? 's' : ''} available to you`}
      />

      <div className="p-8 space-y-6">
        {/* Search + filter bar */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search runbooks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="block w-full rounded-lg border border-gray-300 bg-white py-2 pl-9 pr-3 text-sm
                         focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <SlidersHorizontal className="h-4 w-4 text-gray-400 shrink-0" />
            {usedCategories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat as RunbookCategory | 'All')}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  activeCategory === cat
                    ? 'bg-brand-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-300 bg-white p-12 text-center">
            <p className="text-gray-500">No runbooks match your search.</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((rb) => (
              <RunbookCard key={rb.id} runbook={rb} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
