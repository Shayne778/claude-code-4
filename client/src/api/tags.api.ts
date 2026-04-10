import apiClient from './client';
import type { Tag, CreateTagDto } from '@/types';

export const tagsApi = {
  async list(): Promise<Tag[]> {
    const { data } = await apiClient.get<{ data: Tag[] }>('/tags');
    return data.data;
  },

  async create(dto: CreateTagDto): Promise<Tag> {
    const { data } = await apiClient.post<{ data: Tag }>('/tags', dto);
    return data.data;
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/tags/${id}`);
  },
};
