import { v4 as uuid } from 'uuid';
import { store } from './client';

export function seedDatabase(): void {
  const data = store.load();
  if (data.tasks.length > 0) return; // Already seeded

  const now = new Date().toISOString();

  const tags = [
    { id: uuid(), name: 'frontend', color: '#3b82f6' },
    { id: uuid(), name: 'backend',  color: '#10b981' },
    { id: uuid(), name: 'bug',      color: '#ef4444' },
    { id: uuid(), name: 'feature',  color: '#8b5cf6' },
    { id: uuid(), name: 'docs',     color: '#f59e0b' },
  ];

  const [frontend, backend, bug, feature, docs] = tags;

  const taskDefs = [
    // Todo
    { title: 'Set up CI/CD pipeline',        description: 'Configure GitHub Actions for automated testing and deployment on every push to main.', status: 'todo',        priority: 'high',   dueDate: '2026-04-20', position: 1000, tagIds: [backend.id, docs.id] },
    { title: 'Write API documentation',      description: 'Document all REST endpoints using OpenAPI 3.0 spec. Include request/response examples.',      status: 'todo',        priority: 'medium', dueDate: '2026-04-25', position: 2000, tagIds: [docs.id] },
    { title: 'Add dark mode support',         description: null,                                                                                           status: 'todo',        priority: 'low',    dueDate: null,         position: 3000, tagIds: [frontend.id, feature.id] },
    { title: 'Fix memory leak in worker',     description: 'Profiling shows memory grows unbounded after ~2k requests. Likely a listener not being removed.', status: 'todo',   priority: 'urgent', dueDate: '2026-04-12', position: 4000, tagIds: [backend.id, bug.id] },
    // In Progress
    { title: 'Implement full-text search',   description: 'Add SQLite FTS5 virtual table for fast full-text search across task titles and descriptions.',  status: 'in_progress', priority: 'high',   dueDate: '2026-04-15', position: 1000, tagIds: [backend.id, feature.id] },
    { title: 'Redesign task card component', description: 'New designs from Figma show priority indicator on left border, tags below title.',             status: 'in_progress', priority: 'medium', dueDate: '2026-04-14', position: 2000, tagIds: [frontend.id] },
    { title: 'Migrate to PostgreSQL',         description: 'SQLite works for dev, but production needs Postgres for concurrent writes.',                   status: 'in_progress', priority: 'high',   dueDate: null,         position: 3000, tagIds: [backend.id] },
    // Done
    { title: 'Initial project setup',        description: 'Monorepo scaffold, TypeScript config, Vite, Tailwind, ESLint — all wired up.',                 status: 'done',        priority: 'medium', dueDate: null,         position: 1000, tagIds: [frontend.id, backend.id] },
    { title: 'Design database schema',       description: 'Finalized ER diagram with tasks, tags, and task_tags join table.',                             status: 'done',        priority: 'high',   dueDate: null,         position: 2000, tagIds: [backend.id, docs.id] },
    { title: 'Create component library',     description: 'Button, Input, Select, Badge, Modal, Spinner — all accessible via Radix UI primitives.',       status: 'done',        priority: 'medium', dueDate: null,         position: 3000, tagIds: [frontend.id, feature.id] },
  ] as const;

  const tasks = taskDefs.map(({ tagIds: _tagIds, ...def }) => ({
    ...def,
    id: uuid(),
    description: def.description ?? null,
    dueDate: def.dueDate ?? null,
    createdAt: now,
    updatedAt: now,
  }));

  const taskTags = taskDefs.flatMap((def, i) =>
    def.tagIds.map((tagId) => ({ taskId: tasks[i].id, tagId })),
  );

  store.save({ tasks, tags, taskTags });
  console.log('Database seeded with sample data');
}
