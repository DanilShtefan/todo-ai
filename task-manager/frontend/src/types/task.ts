export type Priority = 'low' | 'medium' | 'high';
export type Status = 'pending' | 'in_progress' | 'done';

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  priority_display: string;
  status: Status;
  status_display: string;
  due_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface TaskListItem {
  id: string;
  title: string;
  description?: string;
  priority: Priority;
  priority_display: string;
  status: Status;
  status_display: string;
  due_date: string | null;
  created_at: string;
}

export interface TaskFilters {
  status?: Status;
  priority?: Priority;
  due_date__lte?: string;
  due_date__gte?: string;
  search?: string;
  ordering?: string;
  page?: number;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface TaskCreateInput {
  title: string;
  description?: string;
  priority?: Priority;
  status?: Status;
  due_date?: string | null;
}

export interface TaskUpdateInput extends Partial<TaskCreateInput> {
  id: string;
}

export interface LLMActionPayload {
  suggest_category: { title: string; description?: string };
  decompose_task: { title: string; description?: string };
  suggest_priority: { description: string; due_date?: string | null };
  generate_summary: { tasks: Array<{ title: string; estimated_hours?: number }> };
}

export interface LLMActionResponse {
  success?: boolean;
  data?: unknown;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
}