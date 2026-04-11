import { v4 as uuid } from 'uuid';
import { store } from '../db/client';
import { tagRepository } from './tag.repository';
import type { Task, CreateTaskDto, UpdateTaskDto, TaskFilters, Status } from '../types';

const REBALANCE_EPSILON = 1e-9;
const REBALANCE_STEP = 1000;

type TaskRow = Omit<Task, 'tags'>;

function attachTags(row: TaskRow): Task {
  return { ...row, tags: tagRepository.findByTaskId(row.id) };
}

export const taskRepository = {
  findAll(filters: TaskFilters = {}): Task[] {
    const { tasks } = store.load();
    let results = tasks as TaskRow[];

    if (filters.status)   results = results.filter((t) => t.status === filters.status);
    if (filters.priority) results = results.filter((t) => t.priority === filters.priority);
    if (filters.search) {
      const term = filters.search.toLowerCase();
      results = results.filter(
        (t) =>
          t.title.toLowerCase().includes(term) ||
          (t.description ?? '').toLowerCase().includes(term),
      );
    }
    if (filters.tagIds && filters.tagIds.length > 0) {
      const { taskTags } = store.load();
      results = results.filter((t) =>
        filters.tagIds!.some((tagId) =>
          taskTags.some((tt) => tt.taskId === t.id && tt.tagId === tagId),
        ),
      );
    }

    const sortBy = filters.sortBy ?? 'position';
    const order  = filters.order  ?? 'asc';

    results.sort((a, b) => {
      const av = a[sortBy as keyof TaskRow] ?? '';
      const bv = b[sortBy as keyof TaskRow] ?? '';
      const cmp = av < bv ? -1 : av > bv ? 1 : 0;
      return order === 'desc' ? -cmp : cmp;
    });

    return results.map(attachTags);
  },

  findById(id: string): Task | null {
    const { tasks } = store.load();
    const row = tasks.find((t) => t.id === id);
    return row ? attachTags(row) : null;
  },

  create(dto: CreateTaskDto): Task {
    const data = store.load();
    const status = dto.status ?? 'todo';
    const positions = data.tasks.filter((t) => t.status === status).map((t) => t.position);
    const position = positions.length > 0 ? Math.max(...positions) + REBALANCE_STEP : REBALANCE_STEP;
    const now = new Date().toISOString();

    const task: TaskRow = {
      id: uuid(),
      title: dto.title,
      description: dto.description ?? null,
      status,
      priority: dto.priority ?? 'medium',
      dueDate: dto.dueDate ?? null,
      position,
      createdAt: now,
      updatedAt: now,
    };

    data.tasks.push(task);

    if (dto.tagIds && dto.tagIds.length > 0) {
      for (const tagId of dto.tagIds) {
        data.taskTags.push({ taskId: task.id, tagId });
      }
    }

    store.save(data);
    return attachTags(task);
  },

  update(id: string, dto: UpdateTaskDto): Task | null {
    const data = store.load();
    const idx = data.tasks.findIndex((t) => t.id === id);
    if (idx === -1) return null;

    const now = new Date().toISOString();
    const existing = data.tasks[idx];

    data.tasks[idx] = {
      ...existing,
      title:       dto.title       ?? existing.title,
      description: dto.description !== undefined ? (dto.description ?? null) : existing.description,
      status:      dto.status      ?? existing.status,
      priority:    dto.priority    ?? existing.priority,
      dueDate:     dto.dueDate     !== undefined ? (dto.dueDate ?? null) : existing.dueDate,
      updatedAt:   now,
    };

    if (dto.tagIds !== undefined) {
      data.taskTags = data.taskTags.filter((tt) => tt.taskId !== id);
      for (const tagId of dto.tagIds) {
        data.taskTags.push({ taskId: id, tagId });
      }
    }

    store.save(data);
    return attachTags(data.tasks[idx]);
  },

  move(id: string, status: Status, position: number): Task | null {
    const data = store.load();
    const idx = data.tasks.findIndex((t) => t.id === id);
    if (idx === -1) return null;

    data.tasks[idx] = { ...data.tasks[idx], status, position, updatedAt: new Date().toISOString() };
    store.save(data);

    this.rebalanceIfNeeded(status);
    return this.findById(id);
  },

  delete(id: string): boolean {
    const data = store.load();
    const before = data.tasks.length;
    data.tasks    = data.tasks.filter((t) => t.id !== id);
    data.taskTags = data.taskTags.filter((tt) => tt.taskId !== id);
    store.save(data);
    return data.tasks.length < before;
  },

  computePosition(prevPos: number | null, nextPos: number | null): number {
    if (prevPos === null && nextPos === null) return REBALANCE_STEP;
    if (prevPos === null) return nextPos! > REBALANCE_STEP ? nextPos! / 2 : nextPos! - REBALANCE_STEP;
    if (nextPos === null) return prevPos + REBALANCE_STEP;
    return (prevPos + nextPos) / 2;
  },

  rebalanceIfNeeded(status: Status): void {
    const data = store.load();
    const rows = data.tasks
      .filter((t) => t.status === status)
      .sort((a, b) => a.position - b.position);

    const needsRebalance = rows.some((row, i) => {
      if (i === 0) return false;
      return Math.abs(row.position - rows[i - 1].position) < REBALANCE_EPSILON;
    });

    if (!needsRebalance) return;

    rows.forEach((row, i) => {
      const idx = data.tasks.findIndex((t) => t.id === row.id);
      if (idx !== -1) data.tasks[idx].position = (i + 1) * REBALANCE_STEP;
    });

    store.save(data);
  },
};
