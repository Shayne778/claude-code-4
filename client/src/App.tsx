import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Header } from '@/components/layout/Header';
import { FilterPanel } from '@/components/filters/FilterPanel';
import { KanbanBoard } from '@/components/board/KanbanBoard';
import { TaskModal } from '@/components/task/TaskModal';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <div className="flex h-screen flex-col overflow-hidden bg-slate-50">
        <Header />
        <FilterPanel />
        <main className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <KanbanBoard />
        </main>
        <TaskModal />
      </div>
    </QueryClientProvider>
  );
}
