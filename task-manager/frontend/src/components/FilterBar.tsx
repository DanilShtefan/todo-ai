import { Search, Plus, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import type { TaskFilters, Status, Priority } from '../types/task';

interface FilterBarProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  onSearchApply: (value: string) => void;
  filters: TaskFilters;
  onFilterChange: (filters: Partial<TaskFilters>) => void;
  onAddTask: () => void;
}

export default function FilterBar({
  searchValue,
  onSearchChange,
  onSearchApply,
  filters,
  onFilterChange,
  onAddTask,
}: FilterBarProps) {
  const [debounced, setDebounced] = useState(searchValue);

  useEffect(() => {
    const timer = setTimeout(() => onSearchApply(debounced), 300);
    return () => clearTimeout(timer);
  }, [debounced, onSearchApply]);

  const clearFilters = () => {
    onFilterChange({
      status: undefined,
      priority: undefined,
      due_date__lte: undefined,
      due_date__gte: undefined,
    });
    setDebounced('');
    onSearchChange('');
    onSearchApply('');
  };

  const hasFilters = filters.status || filters.priority || filters.due_date__lte || filters.due_date__gte;

  return (
    <div className="filter-bar">
      <div className="filter-row">
        <div className="search-wrapper">
          <Search size={14} className="search-icon" />
          <input
            type="text"
            placeholder="Search tasks..."
            className="search-input"
            value={debounced}
            onChange={(e) => {
              setDebounced(e.target.value);
              onSearchChange(e.target.value);
            }}
          />
        </div>

        <select
          className="filter-select"
          value={filters.status || ''}
          onChange={(e) => onFilterChange({ status: (e.target.value as Status) || undefined })}
        >
          <option value="">All Status</option>
          <option value="pending">Pending</option>
          <option value="in_progress">In Progress</option>
          <option value="done">Done</option>
        </select>

        <select
          className="filter-select"
          value={filters.priority || ''}
          onChange={(e) => onFilterChange({ priority: (e.target.value as Priority) || undefined })}
        >
          <option value="">All Priority</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>

        {hasFilters && (
          <button className="btn btn-ghost" onClick={clearFilters}>
            <X size={12} />
            Clear
          </button>
        )}

        <button className="btn btn-primary" onClick={onAddTask}>
          <Plus size={14} />
          Add Task
        </button>
      </div>
    </div>
  );
}