import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { useState } from 'react';
import { KanbanColumn } from './KanbanColumn';
import { TaskCard } from './TaskCard';
import { Spinner } from '@/components/ui/Spinner';
import { useTasks } from '@/hooks/useTasks';
import { useMoveTask } from '@/hooks/useTaskMutations';
import { useTaskStore } from '@/store/taskStore';
import { taskRepository } from '@/utils/position';
import type { Task, Status } from '@/types';

const COLUMNS: Status[] = ['todo', 'in_progress', 'done'];

export function KanbanBoard() {
  const { tasks, isLoading } = useTasks();
  const moveTask = useMoveTask();
  const { setDraggingTaskId } = useTaskStore();
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 }, // Prevents accidental drags on click
    }),
  );

  function handleDragStart(event: DragStartEvent) {
    const task = event.active.data.current?.task as Task | undefined;
    if (task) {
      setActiveTask(task);
      setDraggingTaskId(task.id);
    }
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveTask(null);
    setDraggingTaskId(null);

    const { active, over } = event;
    if (!over) return;

    const draggedTask = active.data.current?.task as Task | undefined;
    if (!draggedTask) return;

    // over.id is either a Status (column drop) or a task.id (card drop)
    const targetStatus = COLUMNS.includes(over.id as Status)
      ? (over.id as Status)
      : tasks.find((t) => t.id === over.id)?.status ?? draggedTask.status;

    if (draggedTask.status === targetStatus && over.id === draggedTask.id) return;

    // Compute new position
    const columnTasks = tasks
      .filter((t) => t.status === targetStatus && t.id !== draggedTask.id)
      .sort((a, b) => a.position - b.position);

    const overIndex = columnTasks.findIndex((t) => t.id === over.id);
    const prevTask = overIndex > 0 ? columnTasks[overIndex - 1] : null;
    const nextTask = overIndex >= 0 ? columnTasks[overIndex] : columnTasks[columnTasks.length - 1] ?? null;

    const position = taskRepository.computePosition(
      prevTask?.position ?? null,
      nextTask?.position ?? null,
    );

    moveTask.mutate({ id: draggedTask.id, dto: { status: targetStatus, position } });
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Spinner size="lg" />
      </div>
    );
  }

  const tasksByStatus = COLUMNS.reduce<Record<Status, Task[]>>(
    (acc, status) => {
      acc[status] = tasks.filter((t) => t.status === status);
      return acc;
    },
    { todo: [], in_progress: [], done: [] },
  );

  return (
    <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className="flex gap-5 p-5 overflow-x-auto min-h-0 flex-1">
        {COLUMNS.map((status) => (
          <KanbanColumn key={status} status={status} tasks={tasksByStatus[status]} />
        ))}
      </div>

      {/* Ghost card shown while dragging */}
      <DragOverlay>
        {activeTask && (
          <div className="rotate-2 opacity-90">
            <TaskCard task={activeTask} />
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}
