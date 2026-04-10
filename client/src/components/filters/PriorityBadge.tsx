import { cn } from '@/utils/cn';
import type { Priority } from '@/types';

const PRIORITY_CONFIG: Record<Priority, { label: string; className: string }> = {
  low: { label: 'Low', className: 'bg-slate-100 text-slate-600' },
  medium: { label: 'Medium', className: 'bg-blue-100 text-blue-700' },
  high: { label: 'High', className: 'bg-amber-100 text-amber-700' },
  urgent: { label: 'Urgent', className: 'bg-red-100 text-red-700 font-semibold' },
};

const BORDER_CONFIG: Record<Priority, string> = {
  low: 'border-slate-300',
  medium: 'border-blue-400',
  high: 'border-amber-400',
  urgent: 'border-red-500',
};

interface PriorityBadgeProps {
  priority: Priority;
  showBorder?: boolean;
  className?: string;
}

export function PriorityBadge({ priority, showBorder = false, className }: PriorityBadgeProps) {
  const config = PRIORITY_CONFIG[priority];
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2 py-0.5 text-xs',
        config.className,
        showBorder && `border-l-2 ${BORDER_CONFIG[priority]}`,
        className,
      )}
    >
      {config.label}
    </span>
  );
}

export { BORDER_CONFIG as PRIORITY_BORDER_CONFIG };
