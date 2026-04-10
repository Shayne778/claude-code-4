export type Priority = 'low' | 'medium' | 'high' | 'urgent';
export type Status = 'todo' | 'in_progress' | 'done';

export interface Tag {
  id: string;
  name: string;
  color: string;
}

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: Status;
  priority: Priority;
  dueDate: string | null;
  position: number;
  createdAt: string;
  updatedAt: string;
  tags: Tag[];
}

export interface CreateTaskDto {
  title: string;
  description?: string;
  status?: Status;
  priority?: Priority;
  dueDate?: string;
  tagIds?: string[];
}

export interface UpdateTaskDto {
  title?: string;
  description?: string;
  status?: Status;
  priority?: Priority;
  dueDate?: string;
  tagIds?: string[];
}

export interface MoveTaskDto {
  status: Status;
  position: number;
}

export interface TaskFilters {
  status?: Status;
  priority?: Priority;
  search?: string;
  tagIds?: string[];
  sortBy?: 'position' | 'dueDate' | 'createdAt';
  order?: 'asc' | 'desc';
}

export interface CreateTagDto {
  name: string;
  color?: string;
}

// API response envelope
export interface ApiSuccess<T> {
  data: T;
  meta?: { total: number };
}

export interface ApiError {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}
