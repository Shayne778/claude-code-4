import { SlidersHorizontal, X } from 'lucide-react';
import { useTaskStore } from '@/store/taskStore';
import { useTags } from '@/hooks/useTasks';
import { Button } from '@/components/ui/Button';
import { PriorityBadge } from './PriorityBadge';
import { cn } from '@/utils/cn';
import type { Priority } from '@/types';

const PRIORITIES: Priority[] = ['low', 'medium', 'high', 'urgent'];

export function FilterPanel() {
  const { filters, setFilterPriority, toggleFilterTag, clearFilters } = useTaskStore();
  const { data: tags = [] } = useTags();

  const hasActiveFilters = filters.priority !== undefined || filters.tagIds.length > 0;

  return (
    <div className="flex flex-wrap items-center gap-2 px-4 py-2 bg-slate-50 border-b border-slate-200">
      <div className="flex items-center gap-1 text-xs font-medium text-slate-500">
        <SlidersHorizontal className="h-3.5 w-3.5" />
        Filters:
      </div>

      {/* Priority filters */}
      {PRIORITIES.map((p) => (
        <button
          key={p}
          onClick={() => setFilterPriority(filters.priority === p ? undefined : p)}
          className={cn(
            'rounded-full transition-all',
            filters.priority === p && 'ring-2 ring-offset-1 ring-sky-400',
          )}
          aria-pressed={filters.priority === p}
        >
          <PriorityBadge priority={p} />
        </button>
      ))}

      {/* Tag filters */}
      {tags.map((tag) => {
        const active = filters.tagIds.includes(tag.id);
        return (
          <button
            key={tag.id}
            onClick={() => toggleFilterTag(tag.id)}
            className={cn(
              'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium transition-all',
              'border',
              active ? 'ring-2 ring-offset-1 ring-sky-400' : 'opacity-70 hover:opacity-100',
            )}
            style={{
              backgroundColor: `${tag.color}22`,
              borderColor: tag.color,
              color: tag.color,
            }}
            aria-pressed={active}
          >
            {tag.name}
          </button>
        );
      })}

      {hasActiveFilters && (
        <Button variant="ghost" size="sm" onClick={clearFilters} className="h-6 gap-1 text-xs text-slate-500">
          <X className="h-3 w-3" />
          Clear
        </Button>
      )}
    </div>
  );
}
