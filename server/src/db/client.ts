import fs from 'fs';
import path from 'path';
import type { Task, Tag } from '../types';

const DB_PATH = path.resolve(process.cwd(), 'tasks.json');

export interface DbSchema {
  tasks: Omit<Task, 'tags'>[];
  tags: Tag[];
  taskTags: { taskId: string; tagId: string }[];
}

function load(): DbSchema {
  if (!fs.existsSync(DB_PATH)) {
    return { tasks: [], tags: [], taskTags: [] };
  }
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf8')) as DbSchema;
}

function save(data: DbSchema): void {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
}

export const store = { load, save };
