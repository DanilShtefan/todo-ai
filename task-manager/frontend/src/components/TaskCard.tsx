import { Check, Tag, Scissors, Zap, Edit2, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { TaskListItem, Priority, Status } from '../types/task';
import { useUpdateTask, useLLMAction } from '../api/tasks';
import { useToast } from '../hooks/useToast';

interface TaskCardProps {
  task: TaskListItem;
  onEdit: () => void;
  onDelete: () => void;
}

const priorityConfig: Record<Priority, { label: string; className: string }> = {
  low: { label: 'Low', className: 'priority-low' },
  medium: { label: 'Medium', className: 'priority-medium' },
  high: { label: 'High', className: 'priority-high' },
};

const statusConfig: Record<Status, string> = {
  pending: 'Pending',
  in_progress: 'In Progress',
  done: 'Done',
};

export default function TaskCard({ task, onEdit, onDelete }: TaskCardProps) {
  const [aiExpanded, setAiExpanded] = useState(false);
  const [aiAction, setAiAction] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<unknown>(null);

  const updateTask = useUpdateTask();
  const llmSuggestPriority = useLLMAction('suggest_priority');
  const llmDecompose = useLLMAction('decompose_task');
  const llmCategory = useLLMAction('suggest_category');
  const { showToast } = useToast();

  const toggleStatus = async () => {
    const newStatus = task.status === 'done' ? 'pending' : 'done';
    await updateTask.mutateAsync({ id: task.id, status: newStatus });
    showToast('Status updated');
  };

  const handleAIAction = async (action: string) => {
    setAiAction(action);
    setAiExpanded(true);
    setAiResult(null);

    try {
      let result;
      if (action === 'priority') {
        result = await llmSuggestPriority.mutateAsync({ description: task.description || task.title });
      } else if (action === 'decompose') {
        result = await llmDecompose.mutateAsync({ title: task.title, description: task.description });
      } else if (action === 'category') {
        result = await llmCategory.mutateAsync({ title: task.title, description: task.description });
      }

      if (result?.success) {
        setAiResult(result.data);
      } else {
        setAiResult(result?.error || 'Error');
        showToast(result?.error?.message || 'AI error');
      }
    } catch {
      setAiResult('Error');
      showToast('AI request failed');
    }
  };

  const applyAI = async () => {
    if (!aiResult || typeof aiResult !== 'object') return;
    if (aiAction === 'priority' && 'priority' in aiResult) {
      await updateTask.mutateAsync({ id: task.id, priority: aiResult.priority as Priority });
      showToast('Priority updated');
    }
    setAiExpanded(false);
    setAiResult(null);
    setAiAction(null);
  };

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return null;
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const priority = priorityConfig[task.priority];
  const isDone = task.status === 'done';

  return (
    <div className={`task-card ${isDone ? 'task-card--done' : ''}`}>
      <div className="task-card__header">
        <button
          className={`task-checkbox ${isDone ? 'task-checkbox--checked' : ''}`}
          onClick={toggleStatus}
        >
          {isDone && <Check size={10} strokeWidth={3} />}
        </button>
        
        <div className="task-card__content">
          <h3 className={`task-card__title ${isDone ? 'task-card__title--done' : ''}`}>
            {task.title}
          </h3>
          {task.description && (
            <p className="task-card__description">{task.description}</p>
          )}
        </div>
      </div>

      <div className="task-card__meta">
        <span className={`priority-badge ${priority.className}`}>{priority.label}</span>
        {task.due_date && (
          <span className="due-date">{formatDate(task.due_date)}</span>
        )}
        <span className="status-badge">{statusConfig[task.status]}</span>
      </div>

      <div className="task-card__actions">
        <div className="ai-actions">
          <button className="ai-btn" onClick={() => handleAIAction('category')}>
            <Tag size={10} />
            Category
          </button>
          <button className="ai-btn" onClick={() => handleAIAction('decompose')}>
            <Scissors size={10} />
            Split
          </button>
          <button className="ai-btn" onClick={() => handleAIAction('priority')}>
            <Zap size={10} />
            Priority
          </button>
        </div>
        
        <div className="card-actions">
          <button className="icon-btn" onClick={onEdit}>
            <Edit2 size={14} />
          </button>
          <button className="icon-btn" onClick={onDelete}>
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {aiExpanded && (
        <div className="ai-result">
          {llmSuggestPriority.isPending || llmDecompose.isPending || llmCategory.isPending ? (
            <div className="ai-loading">
              <div className="spinner"></div>
              <span>AI thinking...</span>
            </div>
          ) : aiResult ? (
            <>
              <pre className="ai-result__content">{JSON.stringify(aiResult, null, 2)}</pre>
              <div className="ai-result__actions">
                <button className="btn btn-primary btn-sm" onClick={applyAI}>Apply</button>
                <button className="btn btn-secondary btn-sm" onClick={() => setAiExpanded(false)}>Cancel</button>
              </div>
            </>
          ) : null}
        </div>
      )}
    </div>
  );
}