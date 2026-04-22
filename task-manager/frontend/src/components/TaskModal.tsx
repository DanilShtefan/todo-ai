import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useCreateTask, useUpdateTask } from '../api/tasks';
import { useToast } from '../hooks/useToast';
import { taskCreateSchema, TaskCreateFormData } from '../utils/validation';
import type { TaskListItem, Priority, Status } from '../types/task';
import Button from './Button';
import Modal from './Modal';

interface TaskModalProps {
  task?: TaskListItem | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const priorities: Priority[] = ['low', 'medium', 'high'];
const statuses: Status[] = ['pending', 'in_progress', 'done'];

const priorityLabels: Record<Priority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

const statusLabels: Record<Status, string> = {
  pending: 'Pending',
  in_progress: 'In Progress',
  done: 'Done',
};

export default function TaskModal({ task, isOpen, onClose, onSuccess }: TaskModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const createTask = useCreateTask();
  const updateTask = useUpdateTask();
  const { showToast } = useToast();

  const defaultValues: TaskCreateFormData = {
    title: task?.title || '',
    description: task?.description || '',
    priority: task?.priority,
    status: task?.status,
    due_date: task?.due_date || null,
  };

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<TaskCreateFormData>({
    resolver: zodResolver(taskCreateSchema),
    defaultValues,
  });

  const handleClose = () => {
    reset();
    onClose();
  };

  const onSubmit = async (data: TaskCreateFormData) => {
    setIsSubmitting(true);
    try {
      if (task) {
        await updateTask.mutateAsync({ id: task.id, ...data });
      } else {
        await createTask.mutateAsync(data);
      }
      onSuccess();
      handleClose();
    } catch {
      showToast(task ? 'Update failed' : 'Create failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={task ? 'Edit Task' : 'New Task'}>
      <form onSubmit={handleSubmit(onSubmit)} className="task-form">
        <div className="form-group">
          <label htmlFor="title">Title</label>
          <input
            id="title"
            type="text"
            className={errors.title ? 'input input-error' : 'input'}
            placeholder="What needs to be done?"
            {...register('title')}
          />
          {errors.title && <span className="error-text">{errors.title.message}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            className="input"
            placeholder="Additional details..."
            rows={3}
            {...register('description')}
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="priority">Priority</label>
            <select id="priority" className="input" {...register('priority')}>
              {priorities.map((p) => (
                <option key={p} value={p}>{priorityLabels[p]}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="status">Status</label>
            <select id="status" className="input" {...register('status')}>
              {statuses.map((s) => (
                <option key={s} value={s}>{statusLabels[s]}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="due_date">Due Date</label>
          <input id="due_date" type="date" className="input" {...register('due_date')} />
        </div>

        <div className="form-actions">
          <Button variant="secondary" onClick={handleClose} type="button">
            Cancel
          </Button>
          <Button variant="primary" isLoading={isSubmitting} type="submit">
            {task ? 'Update' : 'Create'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}