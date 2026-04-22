import { z } from 'zod';

export const taskCreateSchema = z.object({
  title: z.string().min(3, 'Название должно содержать минимум 3 символа').max(255, 'Название не должно превышать 255 символов'),
  description: z.string().max(5000, 'Описание не должно превышать 5000 символов').optional(),
  priority: z.enum(['low', 'medium', 'high']).optional(),
  status: z.enum(['pending', 'in_progress', 'done']).optional(),
  due_date: z.string().nullable().optional(),
});

export const taskUpdateSchema = taskCreateSchema.partial();

export type TaskCreateFormData = z.infer<typeof taskCreateSchema>;
export type TaskUpdateFormData = z.infer<typeof taskUpdateSchema>;

export const llmSuggestCategorySchema = z.object({
  title: z.string().min(1, 'Название обязательно'),
  description: z.string().optional(),
});

export const llmDecomposeTaskSchema = z.object({
  title: z.string().min(1, 'Название обязательно'),
  description: z.string().optional(),
});

export const llmSuggestPrioritySchema = z.object({
  description: z.string().min(1, 'Описание обязательно'),
  due_date: z.string().nullable().optional(),
});

export const llmGenerateSummarySchema = z.object({
  tasks: z.array(
    z.object({
      title: z.string(),
      estimated_hours: z.number().optional(),
    })
  ),
});