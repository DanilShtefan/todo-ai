import { useState } from 'react';
import { useTasks, useDeleteTask } from '../api/tasks';
import { useToast } from '../hooks/useToast';
import type { TaskFilters, TaskListItem } from '../types/task';
import TaskCard from './TaskCard';
import FilterBar from './FilterBar';
import EmptyState from './EmptyState';
import TaskModal from './TaskModal';
import Button from './Button';

export default function TaskList() {
  const [filters, setFilters] = useState<TaskFilters>({});
  const [searchValue, setSearchValue] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskListItem | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data, isLoading, isError, error } = useTasks(filters);
  const deleteTask = useDeleteTask();
  const { showToast } = useToast();

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteTask.mutateAsync(deleteId);
      showToast('Задача удалена', 'success');
      setDeleteId(null);
    } catch {
      showToast('Ошибка при удалении', 'error');
    }
  };

  const handleEdit = (task: TaskListItem) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  const handleAddNew = () => {
    setEditingTask(null);
    setModalOpen(true);
  };

  const handleApplyFilters = (newFilters: Partial<TaskFilters>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  };

  return (
    <div className="task-list-container">
      <FilterBar
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        onSearchApply={(value) => handleApplyFilters({ search: value })}
        filters={filters}
        onFilterChange={handleApplyFilters}
        onAddTask={handleAddNew}
      />

      {isLoading ? (
        <div className="loading-container">
          <div className="spinner"></div>
        </div>
      ) : isError ? (
        <div className="error-state">
          <p>Ошибка загрузки: {String(error)}</p>
        </div>
      ) : !data?.results.length ? (
        <EmptyState onAddTask={handleAddNew} />
      ) : (
        <div className="task-grid">
          {data.results.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onEdit={() => handleEdit(task)}
              onDelete={() => setDeleteId(task.id)}
            />
          ))}
        </div>
      )}

      <TaskModal
        task={editingTask}
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingTask(null);
        }}
        onSuccess={() => {
          showToast(editingTask ? 'Задача обновлена' : 'Задача создана', 'success');
        }}
      />

      {deleteId && (
        <div className="confirm-modal" onClick={() => setDeleteId(null)}>
          <div className="confirm-dialog" onClick={(e) => e.stopPropagation()}>
            <h3>Подтверждение удаления</h3>
            <p>Вы уверены, что хотите удалить эту задачу?</p>
            <div className="confirm-actions">
              <Button variant="danger" isLoading={deleteTask.isPending} onClick={handleDelete}>
                Удалить
              </Button>
              <Button variant="secondary" onClick={() => setDeleteId(null)}>
                Отмена
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}