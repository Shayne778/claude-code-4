import { v4 as uuid } from 'uuid';
import db from '../db/client';
import { tagRepository } from './tag.repository';
import type { Task, CreateTaskDto, UpdateTaskDto, TaskFilters, Status } from '../types';

interface TaskRow {
  id: string;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  due_date: string | null;
  position: number;
  created_at: string;
  updated_at: string;
}

function rowToTask(row: TaskRow): Task {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    status: row.status as Task['status'],
    priority: row.priority as Task['priority'],
    dueDate: row.due_date,
    position: row.position,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    tags: tagRepository.findByTaskId(row.id),
  };
}

const REBALANCE_EPSILON = 1e-9;
const REBALANCE_STEP = 1000;

export const taskRepository = {
  findAll(filters: TaskFilters = {}): Task[] {
    const conditions: string[] = [];
    const params: unknown[] = [];

    if (filters.status) {
      conditions.push('t.status = ?');
      params.push(filters.status);
    }
    if (filters.priority) {
      conditions.push('t.priority = ?');
      params.push(filters.priority);
    }
    if (filters.search) {
      conditions.push('(t.title LIKE ? OR t.description LIKE ?)');
      const term = `%${filters.search}%`;
      params.push(term, term);
    }
    if (filters.tagIds && filters.tagIds.length > 0) {
      const placeholders = filters.tagIds.map(() => '?').join(', ');
      conditions.push(`EXISTS (
        SELECT 1 FROM task_tags tt
        WHERE tt.task_id = t.id AND tt.tag_id IN (${placeholders})
      )`);
      params.push(...filters.tagIds);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const sortField = {
      position: 't.position',
      dueDate: 't.due_date',
      createdAt: 't.created_at',
    }[filters.sortBy ?? 'position'];

    const order = filters.order === 'desc' ? 'DESC' : 'ASC';

    const rows = db.prepare(`
      SELECT t.* FROM tasks t ${where}
      ORDER BY ${sortField} ${order}
    `).all(...params) as TaskRow[];

    return rows.map(rowToTask);
  },

  findById(id: string): Task | null {
    const row = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id) as TaskRow | undefined;
    return row ? rowToTask(row) : null;
  },

  create(dto: CreateTaskDto): Task {
    const id = uuid();
    const now = new Date().toISOString();
    const status = dto.status ?? 'todo';

    // Place at the end of the target column
    const lastRow = db.prepare(
      'SELECT MAX(position) as max_pos FROM tasks WHERE status = ?'
    ).get(status) as { max_pos: number | null };
    const position = (lastRow.max_pos ?? 0) + REBALANCE_STEP;

    const insert = db.transaction(() => {
      db.prepare(`
        INSERT INTO tasks (id, title, description, status, priority, due_date, position, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        id, dto.title, dto.description ?? null, status,
        dto.priority ?? 'medium', dto.dueDate ?? null,
        position, now, now
      );

      if (dto.tagIds && dto.tagIds.length > 0) {
        const insertTag = db.prepare('INSERT INTO task_tags (task_id, tag_id) VALUES (?, ?)');
        for (const tagId of dto.tagIds) {
          insertTag.run(id, tagId);
        }
      }
    });

    insert();
    return this.findById(id)!;
  },

  update(id: string, dto: UpdateTaskDto): Task | null {
    const existing = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id) as TaskRow | undefined;
    if (!existing) return null;

    const now = new Date().toISOString();

    const update = db.transaction(() => {
      db.prepare(`
        UPDATE tasks SET
          title       = COALESCE(?, title),
          description = CASE WHEN ? IS NOT NULL THEN ? ELSE description END,
          status      = COALESCE(?, status),
          priority    = COALESCE(?, priority),
          due_date    = CASE WHEN ? IS NOT NULL THEN ? ELSE due_date END,
          updated_at  = ?
        WHERE id = ?
      `).run(
        dto.title ?? null,
        dto.description !== undefined ? dto.description : null, dto.description ?? null,
        dto.status ?? null,
        dto.priority ?? null,
        dto.dueDate !== undefined ? dto.dueDate : null, dto.dueDate ?? null,
        now, id
      );

      if (dto.tagIds !== undefined) {
        db.prepare('DELETE FROM task_tags WHERE task_id = ?').run(id);
        const insertTag = db.prepare('INSERT INTO task_tags (task_id, tag_id) VALUES (?, ?)');
        for (const tagId of dto.tagIds) {
          insertTag.run(id, tagId);
        }
      }
    });

    update();
    return this.findById(id);
  },

  move(id: string, status: Status, position: number): Task | null {
    const now = new Date().toISOString();
    const result = db.prepare(
      'UPDATE tasks SET status = ?, position = ?, updated_at = ? WHERE id = ?'
    ).run(status, position, now, id);

    if (result.changes === 0) return null;

    // Rebalance if positions get too close
    this.rebalanceIfNeeded(status);
    return this.findById(id);
  },

  delete(id: string): boolean {
    const result = db.prepare('DELETE FROM tasks WHERE id = ?').run(id);
    return result.changes > 0;
  },

  /**
   * Computes a position value between two existing positions using midpoint.
   * Returns null if a rebalance is needed instead.
   */
  computePosition(prevPos: number | null, nextPos: number | null): number {
    if (prevPos === null && nextPos === null) return REBALANCE_STEP;
    if (prevPos === null) return (nextPos! - REBALANCE_STEP > 0) ? nextPos! / 2 : nextPos! - REBALANCE_STEP;
    if (nextPos === null) return prevPos + REBALANCE_STEP;
    return (prevPos + nextPos) / 2;
  },

  rebalanceIfNeeded(status: Status): void {
    const rows = db.prepare(
      'SELECT id, position FROM tasks WHERE status = ? ORDER BY position ASC'
    ).all(status) as { id: string; position: number }[];

    // Check if any adjacent gap is below epsilon
    const needsRebalance = rows.some((row, i) => {
      if (i === 0) return false;
      return Math.abs(row.position - rows[i - 1].position) < REBALANCE_EPSILON;
    });

    if (!needsRebalance) return;

    const rebalance = db.transaction(() => {
      const update = db.prepare('UPDATE tasks SET position = ? WHERE id = ?');
      rows.forEach((row, i) => {
        update.run((i + 1) * REBALANCE_STEP, row.id);
      });
    });
    rebalance();
  },
};
