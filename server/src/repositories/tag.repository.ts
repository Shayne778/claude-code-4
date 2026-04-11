import { v4 as uuid } from 'uuid';
import { store } from '../db/client';
import type { Tag, CreateTagDto } from '../types';

export const tagRepository = {
  findAll(): Tag[] {
    const { tags } = store.load();
    return [...tags].sort((a, b) => a.name.localeCompare(b.name));
  },

  findById(id: string): Tag | null {
    const { tags } = store.load();
    return tags.find((t) => t.id === id) ?? null;
  },

  findByIds(ids: string[]): Tag[] {
    if (ids.length === 0) return [];
    const { tags } = store.load();
    return tags.filter((t) => ids.includes(t.id));
  },

  findByTaskId(taskId: string): Tag[] {
    const { tags, taskTags } = store.load();
    const tagIds = taskTags.filter((tt) => tt.taskId === taskId).map((tt) => tt.tagId);
    return tags.filter((t) => tagIds.includes(t.id)).sort((a, b) => a.name.localeCompare(b.name));
  },

  create(dto: CreateTagDto): Tag {
    const data = store.load();
    const tag: Tag = { id: uuid(), name: dto.name, color: dto.color ?? '#6366f1' };
    data.tags.push(tag);
    store.save(data);
    return tag;
  },

  delete(id: string): boolean {
    const data = store.load();
    const before = data.tags.length;
    data.tags = data.tags.filter((t) => t.id !== id);
    data.taskTags = data.taskTags.filter((tt) => tt.tagId !== id);
    store.save(data);
    return data.tags.length < before;
  },

  existsByName(name: string): boolean {
    const { tags } = store.load();
    return tags.some((t) => t.name === name);
  },
};
