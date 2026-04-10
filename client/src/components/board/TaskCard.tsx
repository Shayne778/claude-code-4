import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { CalendarDays, AlertCircle, GripVertical } from 'lucide-react';
import { PriorityBadge, PRIORITY_BORDER_CONFIG } from '@/components/filters/PriorityBadge';
import { formatDate, isOverdue, isDueToday } from '@/utils/date';
import { useTaskStore } from '@/store/taskStore';
import { cn } from '@/utils/cn';
import type { Task } from '@/types';

interface TaskCardProps {
  task: Task;
}

export function TaskCard({ task }: TaskCardProps) {
  const { openTask } = useTaskStore();
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
    data: { task },
  });

  const style = transform
    ? { transform: CSS.Translate.toString(transform) }
    : undefined;

  const overdue = isOverdue(task.dueDate);
  const dueToday = isDueToday(task.dueDate);

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'group relative flex flex-col gap-2 rounded-lg border bg-white p-3 shadow-sm',
        'border-l-[3px] cursor-pointer transition-shadow',
        PRIORITY_BORDER_CONFIG[task.priority],
        isDragging ? 'shadow-lg opacity-70 rotate-1' : 'hover:shadow-md',
      )}
      onClick={() => openTask(task.id)}
    >
      {/* Drag handle */}
      <div
        {...listeners}
        {...attributes}
        onClick={(e) => e.stopPropagation()}
        className={cn(
          'absolute right-2 top-2 cursor-grab active:cursor-grabbing',
          'text-slate-300 group-hover:text-slate-400 transition-colors',
        )}
        aria-label="Drag to reorder"
      >
        <GripVertical className="h-4 w-4" />
      </div>

      {/* Title */}
      <p className="pr-6 text-sm font-medium text-slate-800 leading-snug line-clamp-2">
        {task.title}
      </p>

      {/* Tags */}
      {task.tags.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {task.tags.slice(0, 3).map((tag) => (
            <span
              key={tag.id}
              className="rounded-full px-1.5 py-px text-[10px] font-medium"
              style={{ backgroundColor: `${tag.color}22`, color: tag.color }}
            >
              {tag.name}
            </span>
          ))}
          {task.tags.length > 3 && (
            <span className="text-[10px] text-slate-400">+{task.tags.length - 3}</span>
          )}
        </div>
      )}

      {/* Footer: priority + due date */}
      <div className="flex items-center justify-between gap-2 mt-0.5">
        <PriorityBadge priority={task.priority} />
        {task.dueDate && (
          <span
            className={cn(
              'inline-flex items-center gap-0.5 text-[10px] font-medium rounded-full px-1.5 py-px',
              overdue ? 'bg-red-100 text-red-600' :
              dueToday ? 'bg-amber-100 text-amber-600' :
              'bg-slate-100 text-slate-500',
            )}
          >
            {overdue && <AlertCircle className="h-2.5 w-2.5" />}
            <CalendarDays className="h-2.5 w-2.5" />
            {formatDate(task.dueDate)}
          </span>
        )}
      </div>
    </div>
  );
}
