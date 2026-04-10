import { CalendarDays, Tag, AlertCircle, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { PriorityBadge } from '@/components/filters/PriorityBadge';
import { formatDate, formatRelative, isOverdue } from '@/utils/date';
import { useDeleteTask } from '@/hooks/useTaskMutations';
import { useTaskStore } from '@/store/taskStore';
import { cn } from '@/utils/cn';
import type { Task } from '@/types';

const STATUS_LABELS: Record<Task['status'], string> = {
  todo: 'To Do',
  in_progress: 'In Progress',
  done: 'Done',
};

interface TaskDetailProps {
  task: Task;
}

export function TaskDetail({ task }: TaskDetailProps) {
  const { setModalMode } = useTaskStore();
  const deleteMutation = useDeleteTask();
  const overdue = isOverdue(task.dueDate);

  return (
    <div className="flex flex-col gap-5">
      {/* Title + actions */}
      <div className="flex items-start justify-between gap-4">
        <h2 className="text-lg font-semibold text-slate-900 leading-snug">{task.title}</h2>
        <div className="flex shrink-0 gap-1.5">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setModalMode('edit')}
            className="text-slate-500"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => deleteMutation.mutate(task.id)}
            loading={deleteMutation.isPending}
            className="text-red-500 hover:bg-red-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete
          </Button>
        </div>
      </div>

      {/* Meta row */}
      <div className="flex flex-wrap gap-2">
        <PriorityBadge priority={task.priority} />
        <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
          {STATUS_LABELS[task.status]}
        </span>
        {task.dueDate && (
          <span
            className={cn(
              'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs',
              overdue ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600',
            )}
          >
            <CalendarDays className="h-3 w-3" />
            {overdue && <AlertCircle className="h-3 w-3" />}
            {formatDate(task.dueDate)}
            {overdue && ' (overdue)'}
          </span>
        )}
      </div>

      {/* Tags */}
      {task.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {task.tags.map((tag) => (
            <span
              key={tag.id}
              className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium"
              style={{ backgroundColor: `${tag.color}22`, color: tag.color }}
            >
              <Tag className="h-2.5 w-2.5" />
              {tag.name}
            </span>
          ))}
        </div>
      )}

      {/* Description */}
      {task.description ? (
        <div className="rounded-lg bg-slate-50 p-3 text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
          {task.description}
        </div>
      ) : (
        <p className="text-sm text-slate-400 italic">No description</p>
      )}

      {/* Footer timestamps */}
      <div className="border-t border-slate-100 pt-3 flex flex-col gap-0.5">
        <p className="text-xs text-slate-400">Created {formatRelative(task.createdAt)}</p>
        <p className="text-xs text-slate-400">Updated {formatRelative(task.updatedAt)}</p>
      </div>
    </div>
  );
}
