import { LayoutDashboard, Plus } from 'lucide-react';
import { SearchBar } from '@/components/filters/SearchBar';
import { Button } from '@/components/ui/Button';
import { useTaskStore } from '@/store/taskStore';

export function Header() {
  const { openCreateModal } = useTaskStore();

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-5 shadow-sm">
      <div className="flex items-center gap-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-600">
          <LayoutDashboard className="h-4.5 w-4.5 text-white" />
        </div>
        <span className="text-base font-bold text-slate-800 tracking-tight">Kanban</span>
      </div>

      <div className="flex items-center gap-3">
        <SearchBar />
        <Button onClick={() => openCreateModal()} size="md">
          <Plus className="h-4 w-4" />
          New Task
        </Button>
      </div>
    </header>
  );
}
