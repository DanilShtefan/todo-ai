import { CheckSquare } from 'lucide-react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import TaskList from './components/TaskList';
import { ToastProvider } from './hooks/useToast';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <div className="app">
          <header className="app-header">
            <div className="header-content">
              <h1>
                <CheckSquare size={16} />
                Tasks
              </h1>
            </div>
          </header>
          <main className="app-main">
            <div className="main-content">
              <TaskList />
            </div>
          </main>
        </div>
      </ToastProvider>
    </QueryClientProvider>
  );
}