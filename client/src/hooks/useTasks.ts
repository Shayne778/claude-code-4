import { useQuery } from '@tanstack/react-query';
import { tasksApi } from '@/api/tasks.api';
import { tagsApi } from '@/api/tags.api';
import { useTaskStore } from '@/store/taskStore';
import { useDebounce } from './useDebounce';
import type { Task, TaskFilters } from '@/types';

export const TASKS_QUERY_KEY = 'tasks';
export const TAGS_QUERY_KEY = 'tags';

export function useTasks() {
  const { searchQuery, filters, optimisticOverrides } = useTaskStore();
  const debouncedSearch = useDebounce(searchQuery, 300);

  const queryFilters: TaskFilters = {
    priority: filters.priority,
    tagIds: filters.tagIds.length > 0 ? filters.tagIds : undefined,
    search: debouncedSearch || undefined,
  };

  const { data: tasks = [], isLoading, error } = useQuery({
    queryKey: [TASKS_QUERY_KEY, queryFilters],
    queryFn: () => tasksApi.list(queryFilters),
    staleTime: 1000 * 30,
  });

  // Merge optimistic overrides on top of server data
  const mergedTasks: Task[] = tasks.map((task) => {
    const override = optimisticOverrides[task.id];
    return override ? { ...task, ...override } : task;
  });

  return { tasks: mergedTasks, isLoading, error };
}

export function useTags() {
  return useQuery({
    queryKey: [TAGS_QUERY_KEY],
    queryFn: () => tagsApi.list(),
    staleTime: 1000 * 60 * 5, // Tags rarely change
  });
}

export function useTask(id: string | null) {
  return useQuery({
    queryKey: [TASKS_QUERY_KEY, id],
    queryFn: () => tasksApi.get(id!),
    enabled: id !== null,
  });
}
