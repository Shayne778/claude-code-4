import { v4 as uuid } from 'uuid';
import db from '../db/client';
import type { Tag, CreateTagDto } from '../types';

interface TagRow {
  id: string;
  name: string;
  color: string;
}

function rowToTag(row: TagRow): Tag {
  return { id: row.id, name: row.name, color: row.color };
}

export const tagRepository = {
  findAll(): Tag[] {
    const rows = db.prepare('SELECT * FROM tags ORDER BY name').all() as TagRow[];
    return rows.map(rowToTag);
  },

  findById(id: string): Tag | null {
    const row = db.prepare('SELECT * FROM tags WHERE id = ?').get(id) as TagRow | undefined;
    return row ? rowToTag(row) : null;
  },

  findByIds(ids: string[]): Tag[] {
    if (ids.length === 0) return [];
    const placeholders = ids.map(() => '?').join(', ');
    const rows = db.prepare(`SELECT * FROM tags WHERE id IN (${placeholders})`).all(...ids) as TagRow[];
    return rows.map(rowToTag);
  },

  findByTaskId(taskId: string): Tag[] {
    const rows = db.prepare(`
      SELECT t.* FROM tags t
      JOIN task_tags tt ON tt.tag_id = t.id
      WHERE tt.task_id = ?
      ORDER BY t.name
    `).all(taskId) as TagRow[];
    return rows.map(rowToTag);
  },

  create(dto: CreateTagDto): Tag {
    const id = uuid();
    const color = dto.color ?? '#6366f1';
    db.prepare('INSERT INTO tags (id, name, color) VALUES (?, ?, ?)').run(id, dto.name, color);
    return { id, name: dto.name, color };
  },

  delete(id: string): boolean {
    const result = db.prepare('DELETE FROM tags WHERE id = ?').run(id);
    return result.changes > 0;
  },

  existsByName(name: string): boolean {
    const row = db.prepare('SELECT 1 FROM tags WHERE name = ?').get(name);
    return row !== undefined;
  },
};
