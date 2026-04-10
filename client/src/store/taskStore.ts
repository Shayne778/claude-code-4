import { create } from 'zustand';
import type { Priority, Status, Task } from '@/types';

interface Filters {
  priority?: Priority;
  tagIds: string[];
}

type ModalMode = 'view' | 'edit' | 'create';

interface TaskStore {
  // Search & filters
  searchQuery: string;
  filters: Filters;
  setSearchQuery: (query: string) => void;
  setFilterPriority: (priority: Priority | undefined) => void;
  toggleFilterTag: (tagId: string) => void;
  clearFilters: () => void;

  // Modal state
  selectedTaskId: string | null;
  modalMode: ModalMode;
  openTask: (id: string, mode?: ModalMode) => void;
  openCreateModal: (defaultStatus?: Status) => void;
  closeModal: () => void;
  setModalMode: (mode: ModalMode) => void;
  defaultStatus: Status;

  // Optimistic drag state — task id → new status while drag is in flight
  draggingTaskId: string | null;
  setDraggingTaskId: (id: string | null) => void;

  // Optimistic task overrides — keyed by task id — applied on top of server data
  optimisticOverrides: Record<string, Partial<Task>>;
  applyOptimisticOverride: (id: string, override: Partial<Task>) => void;
  clearOptimisticOverride: (id: string) => void;
}

export const useTaskStore = create<TaskStore>((set) => ({
  searchQuery: '',
  filters: { tagIds: [] },

  setSearchQuery: (query) => set({ searchQuery: query }),

  setFilterPriority: (priority) =>
    set((s) => ({ filters: { ...s.filters, priority } })),

  toggleFilterTag: (tagId) =>
    set((s) => {
      const tagIds = s.filters.tagIds.includes(tagId)
        ? s.filters.tagIds.filter((id) => id !== tagId)
        : [...s.filters.tagIds, tagId];
      return { filters: { ...s.filters, tagIds } };
    }),

  clearFilters: () =>
    set({ searchQuery: '', filters: { tagIds: [] } }),

  selectedTaskId: null,
  modalMode: 'view',
  defaultStatus: 'todo',

  openTask: (id, mode = 'view') =>
    set({ selectedTaskId: id, modalMode: mode }),

  openCreateModal: (defaultStatus = 'todo') =>
    set({ selectedTaskId: null, modalMode: 'create', defaultStatus }),

  closeModal: () =>
    set({ selectedTaskId: null }),

  setModalMode: (mode) => set({ modalMode: mode }),

  draggingTaskId: null,
  setDraggingTaskId: (id) => set({ draggingTaskId: id }),

  optimisticOverrides: {},

  applyOptimisticOverride: (id, override) =>
    set((s) => ({
      optimisticOverrides: { ...s.optimisticOverrides, [id]: override },
    })),

  clearOptimisticOverride: (id) =>
    set((s) => {
      const { [id]: _, ...rest } = s.optimisticOverrides;
      return { optimisticOverrides: rest };
    }),
}));
