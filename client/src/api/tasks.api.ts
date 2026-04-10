import apiClient from './client';
import type { Task, CreateTaskDto, UpdateTaskDto, MoveTaskDto, TaskFilters } from '@/types';

function buildParams(filters: TaskFilters): Record<string, string> {
  const params: Record<string, string> = {};
  if (filters.status) params.status = filters.status;
  if (filters.priority) params.priority = filters.priority;
  if (filters.search) params.search = filters.search;
  if (filters.tagIds && filters.tagIds.length > 0) {
    params.tagIds = filters.tagIds.join(',');
  }
  return params;
}

export const tasksApi = {
  async list(filters: TaskFilters = {}): Promise<Task[]> {
    const { data } = await apiClient.get<{ data: Task[] }>('/tasks', {
      params: buildParams(filters),
    });
    return data.data;
  },

  async get(id: string): Promise<Task> {
    const { data } = await apiClient.get<{ data: Task }>(`/tasks/${id}`);
    return data.data;
  },

  async create(dto: CreateTaskDto): Promise<Task> {
    const { data } = await apiClient.post<{ data: Task }>('/tasks', dto);
    return data.data;
  },

  async update(id: string, dto: UpdateTaskDto): Promise<Task> {
    const { data } = await apiClient.patch<{ data: Task }>(`/tasks/${id}`, dto);
    return data.data;
  },

  async move(id: string, dto: MoveTaskDto): Promise<Task> {
    const { data } = await apiClient.patch<{ data: Task }>(`/tasks/${id}/move`, dto);
    return data.data;
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/tasks/${id}`);
  },
};
