import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import client from './client';
import type {
  Task,
  TaskListItem,
  TaskFilters,
  TaskCreateInput,
  TaskUpdateInput,
  PaginatedResponse,
  LLMActionPayload,
  LLMActionResponse,
} from '../types/task';

const TASK_KEYS = {
  all: ['tasks'] as const,
  lists: () => [...TASK_KEYS.all, 'list'] as const,
  list: (filters: TaskFilters) => [...TASK_KEYS.lists(), filters] as const,
};

export function useTasks(filters: TaskFilters = {}) {
  return useQuery({
    queryKey: TASK_KEYS.list(filters),
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters.status) params.append('status', filters.status);
      if (filters.priority) params.append('priority', filters.priority);
      if (filters.due_date__lte) params.append('due_date__lte', filters.due_date__lte);
      if (filters.due_date__gte) params.append('due_date__gte', filters.due_date__gte);
      if (filters.search) params.append('search', filters.search);
      if (filters.ordering) params.append('ordering', filters.ordering);
      if (filters.page) params.append('page', String(filters.page));

      const { data } = await client.get<PaginatedResponse<TaskListItem>>('/tasks/', {
        params: params,
      });
      return data;
    },
    staleTime: 1000,
  });
}

export function useCreateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: TaskCreateInput) => {
      const { data } = await client.post<Task>('/tasks/', input);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TASK_KEYS.all });
    },
  });
}

export function useUpdateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: TaskUpdateInput) => {
      const { id, ...data } = input;
      const { data: result } = await client.patch<Task>(`/tasks/${id}/`, data);
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TASK_KEYS.all });
    },
  });
}

export function useDeleteTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await client.delete(`/tasks/${id}/`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TASK_KEYS.all });
    },
  });
}

export function useLLMAction<T extends keyof LLMActionPayload>(
  actionType: T
) {
  return useMutation({
    mutationFn: async (payload: LLMActionPayload[T]) => {
      const { data } = await client.post<LLMActionResponse>('/tasks/llm_suggest/', {
        action: actionType,
        payload,
      });
      return data;
    },
  });
}