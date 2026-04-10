import { useMutation, useQueryClient } from '@tanstack/react-query';
import { tasksApi } from '@/api/tasks.api';
import { tagsApi } from '@/api/tags.api';
import { useTaskStore } from '@/store/taskStore';
import { TASKS_QUERY_KEY, TAGS_QUERY_KEY } from './useTasks';
import type { CreateTaskDto, UpdateTaskDto, MoveTaskDto, CreateTagDto } from '@/types';

export function useCreateTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateTaskDto) => tasksApi.create(dto),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [TASKS_QUERY_KEY] }),
  });
}

export function useUpdateTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateTaskDto }) =>
      tasksApi.update(id, dto),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [TASKS_QUERY_KEY] }),
  });
}

export function useMoveTask() {
  const queryClient = useQueryClient();
  const { applyOptimisticOverride, clearOptimisticOverride } = useTaskStore();

  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: MoveTaskDto }) =>
      tasksApi.move(id, dto),

    onMutate: ({ id, dto }) => {
      // Optimistically update the task's status in local state
      applyOptimisticOverride(id, { status: dto.status, position: dto.position });
      return { id }; // context for onError
    },

    onSuccess: (_data, { id }) => {
      clearOptimisticOverride(id);
      queryClient.invalidateQueries({ queryKey: [TASKS_QUERY_KEY] });
    },

    onError: (_err, _vars, context) => {
      // Roll back the optimistic update
      if (context?.id) clearOptimisticOverride(context.id);
    },
  });
}

export function useDeleteTask() {
  const queryClient = useQueryClient();
  const { closeModal } = useTaskStore();
  return useMutation({
    mutationFn: (id: string) => tasksApi.delete(id),
    onSuccess: () => {
      closeModal();
      queryClient.invalidateQueries({ queryKey: [TASKS_QUERY_KEY] });
    },
  });
}

export function useCreateTag() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateTagDto) => tagsApi.create(dto),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [TAGS_QUERY_KEY] }),
  });
}

export function useDeleteTag() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => tagsApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [TAGS_QUERY_KEY] }),
  });
}
