import { taskRepository } from '../repositories/task.repository';
import { tagRepository } from '../repositories/tag.repository';
import { AppError } from '../utils/AppError';
import type { Task, CreateTaskDto, UpdateTaskDto, MoveTaskDto, TaskFilters } from '../types';

export const taskService = {
  listTasks(filters: TaskFilters): Task[] {
    return taskRepository.findAll(filters);
  },

  getTask(id: string): Task {
    const task = taskRepository.findById(id);
    if (!task) throw AppError.notFound('Task');
    return task;
  },

  createTask(dto: CreateTaskDto): Task {
    if (dto.tagIds && dto.tagIds.length > 0) {
      const foundTags = tagRepository.findByIds(dto.tagIds);
      if (foundTags.length !== dto.tagIds.length) {
        throw AppError.badRequest('One or more tag IDs are invalid');
      }
    }
    return taskRepository.create(dto);
  },

  updateTask(id: string, dto: UpdateTaskDto): Task {
    if (dto.tagIds && dto.tagIds.length > 0) {
      const foundTags = tagRepository.findByIds(dto.tagIds);
      if (foundTags.length !== dto.tagIds.length) {
        throw AppError.badRequest('One or more tag IDs are invalid');
      }
    }
    const task = taskRepository.update(id, dto);
    if (!task) throw AppError.notFound('Task');
    return task;
  },

  moveTask(id: string, dto: MoveTaskDto): Task {
    const task = taskRepository.findById(id);
    if (!task) throw AppError.notFound('Task');

    const moved = taskRepository.move(id, dto.status, dto.position);
    if (!moved) throw AppError.notFound('Task');
    return moved;
  },

  deleteTask(id: string): void {
    const deleted = taskRepository.delete(id);
    if (!deleted) throw AppError.notFound('Task');
  },
};
