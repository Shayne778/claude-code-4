import { Modal } from '@/components/ui/Modal';
import { Spinner } from '@/components/ui/Spinner';
import { TaskDetail } from './TaskDetail';
import { TaskForm } from './TaskForm';
import { useTask } from '@/hooks/useTasks';
import { useCreateTask, useUpdateTask } from '@/hooks/useTaskMutations';
import { useTaskStore } from '@/store/taskStore';
import type { CreateTaskDto, UpdateTaskDto } from '@/types';

export function TaskModal() {
  const { selectedTaskId, modalMode, closeModal, defaultStatus } = useTaskStore();
  const isOpen = modalMode === 'create' || selectedTaskId !== null;

  const { data: task, isLoading } = useTask(selectedTaskId);
  const createMutation = useCreateTask();
  const updateMutation = useUpdateTask();

  const handleCreate = async (dto: CreateTaskDto | UpdateTaskDto) => {
    await createMutation.mutateAsync(dto as CreateTaskDto);
    closeModal();
  };

  const handleUpdate = async (dto: CreateTaskDto | UpdateTaskDto) => {
    if (!selectedTaskId) return;
    await updateMutation.mutateAsync({ id: selectedTaskId, dto: dto as UpdateTaskDto });
    closeModal();
  };

  const title =
    modalMode === 'create' ? 'New Task' :
    modalMode === 'edit' ? 'Edit Task' :
    undefined;

  return (
    <Modal
      open={isOpen}
      onOpenChange={(open) => { if (!open) closeModal(); }}
      title={title}
      size="lg"
    >
      {modalMode === 'create' ? (
        <TaskForm
          defaultStatus={defaultStatus}
          onSubmit={handleCreate}
          onCancel={closeModal}
          isSubmitting={createMutation.isPending}
        />
      ) : isLoading ? (
        <div className="flex justify-center py-8">
          <Spinner size="lg" />
        </div>
      ) : task ? (
        modalMode === 'view' ? (
          <TaskDetail task={task} />
        ) : (
          <TaskForm
            initialValues={task}
            onSubmit={handleUpdate}
            onCancel={closeModal}
            isSubmitting={updateMutation.isPending}
          />
        )
      ) : null}
    </Modal>
  );
}
