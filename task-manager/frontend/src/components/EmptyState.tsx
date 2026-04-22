interface EmptyStateProps {
  onAddTask: () => void;
}

export default function EmptyState({ onAddTask }: EmptyStateProps) {
  return (
    <div className="empty-state">
      <div className="empty-state__icon">📝</div>
      <h3>Задач не найдено</h3>
      <p>Добавьте первую задачу, чтобы начать</p>
      <button className="btn btn-primary" onClick={onAddTask}>
        + Добавить задачу
      </button>
    </div>
  );
}