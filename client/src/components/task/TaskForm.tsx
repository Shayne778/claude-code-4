import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';
import { Plus, Tag } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useTags } from '@/hooks/useTasks';
import { useCreateTag } from '@/hooks/useTaskMutations';
import { cn } from '@/utils/cn';
import type { Task, CreateTaskDto, UpdateTaskDto, Status, Priority } from '@/types';

const taskSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().max(2000).optional(),
  status: z.enum(['todo', 'in_progress', 'done']),
  priority: z.enum(['low', 'medium', 'high', 'urgent']),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal('')),
  tagIds: z.array(z.string()),
});

type TaskFormValues = z.infer<typeof taskSchema>;

const STATUSES: { value: Status; label: string }[] = [
  { value: 'todo', label: 'To Do' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'done', label: 'Done' },
];

const PRIORITIES: { value: Priority; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
];

interface TaskFormProps {
  initialValues?: Task;
  defaultStatus?: Status;
  onSubmit: (dto: CreateTaskDto | UpdateTaskDto) => void | Promise<void>;
  onCancel: () => void;
  isSubmitting?: boolean;
}

export function TaskForm({ initialValues, defaultStatus = 'todo', onSubmit, onCancel, isSubmitting }: TaskFormProps) {
  const { data: tags = [] } = useTags();
  const createTagMutation = useCreateTag();
  const [newTagName, setNewTagName] = useState('');

  const { register, handleSubmit, control, formState: { errors } } = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: initialValues?.title ?? '',
      description: initialValues?.description ?? '',
      status: initialValues?.status ?? defaultStatus,
      priority: initialValues?.priority ?? 'medium',
      dueDate: initialValues?.dueDate ?? '',
      tagIds: initialValues?.tags.map((t) => t.id) ?? [],
    },
  });

  const handleAddTag = async () => {
    const name = newTagName.trim();
    if (!name) return;
    await createTagMutation.mutateAsync({ name, color: randomTagColor() });
    setNewTagName('');
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      {/* Title */}
      <Input
        {...register('title')}
        label="Title"
        placeholder="Task title"
        error={errors.title?.message}
        autoFocus
      />

      {/* Description */}
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-slate-700">Description</label>
        <textarea
          {...register('description')}
          placeholder="Add a description..."
          rows={3}
          className={cn(
            'w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm',
            'placeholder:text-slate-400 resize-none',
            'focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent',
          )}
        />
      </div>

      {/* Status + Priority */}
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-slate-700">Status</label>
          <Controller
            name="status"
            control={control}
            render={({ field }) => (
              <select
                {...field}
                className="h-9 rounded-md border border-slate-300 bg-white px-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
              >
                {STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            )}
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-slate-700">Priority</label>
          <Controller
            name="priority"
            control={control}
            render={({ field }) => (
              <select
                {...field}
                className="h-9 rounded-md border border-slate-300 bg-white px-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
              >
                {PRIORITIES.map((p) => (
                  <option key={p.value} value={p.value}>{p.label}</option>
                ))}
              </select>
            )}
          />
        </div>
      </div>

      {/* Due date */}
      <Input
        {...register('dueDate')}
        type="date"
        label="Due Date"
        error={errors.dueDate?.message}
      />

      {/* Tags */}
      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-slate-700">Tags</label>
        <Controller
          name="tagIds"
          control={control}
          render={({ field }) => (
            <div className="flex flex-wrap gap-1.5">
              {tags.map((tag) => {
                const selected = field.value.includes(tag.id);
                return (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => {
                      const next = selected
                        ? field.value.filter((id) => id !== tag.id)
                        : [...field.value, tag.id];
                      field.onChange(next);
                    }}
                    className={cn(
                      'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium',
                      'border transition-all',
                      selected ? 'ring-2 ring-offset-1 ring-sky-400' : 'opacity-60 hover:opacity-100',
                    )}
                    style={{
                      backgroundColor: `${tag.color}22`,
                      borderColor: tag.color,
                      color: tag.color,
                    }}
                  >
                    <Tag className="h-2.5 w-2.5" />
                    {tag.name}
                  </button>
                );
              })}
            </div>
          )}
        />

        {/* Inline tag creation */}
        <div className="flex gap-1.5">
          <input
            value={newTagName}
            onChange={(e) => setNewTagName(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddTag(); } }}
            placeholder="New tag name..."
            className="h-7 flex-1 rounded-md border border-dashed border-slate-300 bg-transparent px-2 text-xs placeholder:text-slate-400 focus:outline-none focus:border-sky-400"
          />
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleAddTag}
            loading={createTagMutation.isPending}
            disabled={!newTagName.trim()}
            className="h-7 px-2 text-xs"
          >
            <Plus className="h-3 w-3" />
            Add
          </Button>
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={isSubmitting}>
          {initialValues ? 'Save Changes' : 'Create Task'}
        </Button>
      </div>
    </form>
  );
}

function randomTagColor(): string {
  const colors = ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ef4444', '#ec4899', '#14b8a6'];
  return colors[Math.floor(Math.random() * colors.length)];
}
