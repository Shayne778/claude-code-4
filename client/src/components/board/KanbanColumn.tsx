import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Plus, ClipboardList } from 'lucide-react';
import { TaskCard } from './TaskCard';
import { Button } from '@/components/ui/Button';
import { useTaskStore } from '@/store/taskStore';
import { cn } from '@/utils/cn';
import type { Task, Status } from '@/types';

const COLUMN_CONFIG: Record<Status, { title: string; headerClass: string; countClass: string }> = {
  todo: {
    title: 'To Do',
    headerClass: 'border-slate-300',
    countClass: 'bg-slate-100 text-slate-600',
  },
  in_progress: {
    title: 'In Progress',
    headerClass: 'border-sky-400',
    countClass: 'bg-sky-100 text-sky-700',
  },
  done: {
    title: 'Done',
    headerClass: 'border-emerald-400',
    countClass: 'bg-emerald-100 text-emerald-700',
  },
};

interface KanbanColumnProps {
  status: Status;
  tasks: Task[];
}

export function KanbanColumn({ status, tasks }: KanbanColumnProps) {
  const { openCreateModal } = useTaskStore();
  const config = COLUMN_CONFIG[status];

  const { setNodeRef, isOver } = useDroppable({ id: status });

  const sortedTasks = [...tasks].sort((a, b) => a.position - b.position);
  const taskIds = sortedTasks.map((t) => t.id);

  return (
    <div className="flex flex-col gap-3 min-w-0 flex-1">
      {/* Column header */}
      <div className={cn('flex items-center justify-between border-b-2 pb-2', config.headerClass)}>
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-slate-700">{config.title}</h3>
          <span className={cn('rounded-full px-1.5 py-0.5 text-xs font-medium', config.countClass)}>
            {tasks.length}
          </span>
        </div>
        <button
          onClick={() => openCreateModal(status)}
          className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
          aria-label={`Add task to ${config.title}`}
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      {/* Drop zone */}
      <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
        <div
          ref={setNodeRef}
          className={cn(
            'flex flex-col gap-2 min-h-[120px] rounded-lg p-1 transition-colors',
            isOver && 'bg-sky-50 ring-2 ring-sky-300 ring-dashed',
          )}
        >
          {sortedTasks.length > 0 ? (
            sortedTasks.map((task) => <TaskCard key={task.id} task={task} />)
          ) : (
            <div className="flex flex-col items-center justify-center gap-2 py-8 text-center">
              <ClipboardList className="h-8 w-8 text-slate-200" />
              <p className="text-xs text-slate-400">No tasks</p>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => openCreateModal(status)}
                className="text-xs text-slate-400"
              >
                <Plus className="h-3 w-3" />
                Add one
              </Button>
            </div>
          )}
        </div>
      </SortableContext>
    </div>
  );
}
