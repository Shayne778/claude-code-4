import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate.middleware';
import { taskService } from '../services/task.service';
import type { TaskFilters } from '../types';

const router = Router();

const prioritySchema = z.enum(['low', 'medium', 'high', 'urgent']);
const statusSchema = z.enum(['todo', 'in_progress', 'done']);

const createTaskSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(2000).optional(),
  status: statusSchema.optional(),
  priority: prioritySchema.optional(),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  tagIds: z.array(z.string().uuid()).optional(),
});

const updateTaskSchema = createTaskSchema.partial();

const moveTaskSchema = z.object({
  status: statusSchema,
  position: z.number(),
});

router.get('/', (req, res, next) => {
  try {
    const filters: TaskFilters = {
      status: req.query.status as TaskFilters['status'],
      priority: req.query.priority as TaskFilters['priority'],
      search: req.query.search as string | undefined,
      tagIds: req.query.tagIds
        ? String(req.query.tagIds).split(',').filter(Boolean)
        : undefined,
      sortBy: (req.query.sortBy as TaskFilters['sortBy']) ?? 'position',
      order: (req.query.order as TaskFilters['order']) ?? 'asc',
    };
    const tasks = taskService.listTasks(filters);
    res.json({ data: tasks, meta: { total: tasks.length } });
  } catch (err) {
    next(err);
  }
});

router.post('/', validate(createTaskSchema), (req, res, next) => {
  try {
    const task = taskService.createTask(req.body);
    res.status(201).json({ data: task });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', (req, res, next) => {
  try {
    const task = taskService.getTask(req.params.id);
    res.json({ data: task });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id', validate(updateTaskSchema), (req, res, next) => {
  try {
    const task = taskService.updateTask(req.params.id, req.body);
    res.json({ data: task });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/move', validate(moveTaskSchema), (req, res, next) => {
  try {
    const task = taskService.moveTask(req.params.id, req.body);
    res.json({ data: task });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', (req, res, next) => {
  try {
    taskService.deleteTask(req.params.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

export default router;
