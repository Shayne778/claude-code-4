import { v4 as uuid } from 'uuid';
import db from './client';

export function seedDatabase(): void {
  const taskCount = (db.prepare('SELECT COUNT(*) as count FROM tasks').get() as { count: number }).count;
  if (taskCount > 0) return; // Already seeded

  const now = new Date().toISOString();

  // Tags
  const tags = [
    { id: uuid(), name: 'frontend', color: '#3b82f6' },
    { id: uuid(), name: 'backend', color: '#10b981' },
    { id: uuid(), name: 'bug', color: '#ef4444' },
    { id: uuid(), name: 'feature', color: '#8b5cf6' },
    { id: uuid(), name: 'docs', color: '#f59e0b' },
  ];

  const insertTag = db.prepare('INSERT INTO tags (id, name, color) VALUES (?, ?, ?)');
  for (const tag of tags) {
    insertTag.run(tag.id, tag.name, tag.color);
  }

  const [frontend, backend, bug, feature, docs] = tags;

  // Tasks
  const tasks = [
    // Todo column
    { id: uuid(), title: 'Set up CI/CD pipeline', description: 'Configure GitHub Actions for automated testing and deployment on every push to main.', status: 'todo', priority: 'high', due_date: '2026-04-20', position: 1000, tagIds: [backend.id, docs.id] },
    { id: uuid(), title: 'Write API documentation', description: 'Document all REST endpoints using OpenAPI 3.0 spec. Include request/response examples.', status: 'todo', priority: 'medium', due_date: '2026-04-25', position: 2000, tagIds: [docs.id] },
    { id: uuid(), title: 'Add dark mode support', description: null, status: 'todo', priority: 'low', due_date: null, position: 3000, tagIds: [frontend.id, feature.id] },
    { id: uuid(), title: 'Fix memory leak in worker thread', description: 'Profiling shows memory grows unbounded after ~2k requests. Likely a listener not being removed.', status: 'todo', priority: 'urgent', due_date: '2026-04-12', position: 4000, tagIds: [backend.id, bug.id] },
    // In Progress column
    { id: uuid(), title: 'Implement search with full-text index', description: 'Add SQLite FTS5 virtual table for fast full-text search across task titles and descriptions.', status: 'in_progress', priority: 'high', due_date: '2026-04-15', position: 1000, tagIds: [backend.id, feature.id] },
    { id: uuid(), title: 'Redesign task card component', description: 'New designs from Figma show priority indicator on left border, tags below title, avatar for assignee.', status: 'in_progress', priority: 'medium', due_date: '2026-04-14', position: 2000, tagIds: [frontend.id] },
    { id: uuid(), title: 'Migrate database to PostgreSQL', description: 'SQLite works for dev, but production needs Postgres for concurrent writes. Update ORM config and run migration scripts.', status: 'in_progress', priority: 'high', due_date: null, position: 3000, tagIds: [backend.id] },
    // Done column
    { id: uuid(), title: 'Initial project setup', description: 'Monorepo scaffold, TypeScript config, Vite, Tailwind, ESLint — all wired up.', status: 'done', priority: 'medium', due_date: null, position: 1000, tagIds: [frontend.id, backend.id] },
    { id: uuid(), title: 'Design database schema', description: 'Finalized ER diagram with tasks, tags, and task_tags join table. Position uses float midpoint ordering.', status: 'done', priority: 'high', due_date: null, position: 2000, tagIds: [backend.id, docs.id] },
    { id: uuid(), title: 'Create component library', description: 'Button, Input, Select, Badge, Modal, Spinner — all accessible via Radix UI primitives with Tailwind styling.', status: 'done', priority: 'medium', due_date: null, position: 3000, tagIds: [frontend.id, feature.id] },
  ];

  const insertTask = db.prepare(`
    INSERT INTO tasks (id, title, description, status, priority, due_date, position, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertTaskTag = db.prepare('INSERT INTO task_tags (task_id, tag_id) VALUES (?, ?)');

  const seedAll = db.transaction(() => {
    for (const task of tasks) {
      insertTask.run(task.id, task.title, task.description, task.status, task.priority, task.due_date, task.position, now, now);
      for (const tagId of task.tagIds) {
        insertTaskTag.run(task.id, tagId);
      }
    }
  });

  seedAll();
  console.log('Database seeded with sample data');
}
