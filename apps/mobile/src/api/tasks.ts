import { api } from "./client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export type TaskPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";
export type TaskStatus = "TODO" | "IN_PROGRESS" | "DONE";
export type RecurrencePattern = "NONE" | "DAILY" | "WEEKLY" | "MONTHLY";
export type DueDateShortcut = "today" | "tomorrow" | "nextWeek";

export interface Category {
  id: string;
  name: string;
  color: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Tag {
  id: string;
  name: string;
  color: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Subtask {
  id: string;
  title: string;
  isCompleted: boolean;
  taskId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  isCompleted: boolean;
  position: number;
  categoryId: string | null;
  category?: Category | null;
  tags: Tag[];
  subtasks: Subtask[];
  recurrencePattern: RecurrencePattern;
  recurrenceEnd: string | null;
  aiPrioritizationReason: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskPayload {
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: string;
  categoryId?: string;
  tagIds?: string[];
  recurrencePattern?: RecurrencePattern;
  recurrenceEnd?: string;
  subtasks?: Array<{ title: string }>;
}

export interface UpdateTaskPayload {
  title?: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: string | null;
  isCompleted?: boolean;
  position?: number;
  categoryId?: string | null;
  tagIds?: string[];
  recurrencePattern?: RecurrencePattern;
  recurrenceEnd?: string | null;
}

export const tasksApi = {
  // Categories
  getCategories: async (): Promise<Category[]> => {
    const response = await api.get<Category[]>("/categories");
    return response.data;
  },
  createCategory: async (name: string, color?: string): Promise<Category> => {
    const response = await api.post<Category>("/categories", { name, color });
    return response.data;
  },
  updateCategory: async (id: string, name: string, color?: string): Promise<Category> => {
    const response = await api.put<Category>(`/categories/${id}`, { name, color });
    return response.data;
  },
  deleteCategory: async (id: string): Promise<void> => {
    await api.delete(`/categories/${id}`);
  },

  // Tags
  getTags: async (): Promise<Tag[]> => {
    const response = await api.get<Tag[]>("/tags");
    return response.data;
  },
  createTag: async (name: string, color?: string): Promise<Tag> => {
    const response = await api.post<Tag>("/tags", { name, color });
    return response.data;
  },
  updateTag: async (id: string, name: string, color?: string): Promise<Tag> => {
    const response = await api.put<Tag>(`/tags/${id}`, { name, color });
    return response.data;
  },
  deleteTag: async (id: string): Promise<void> => {
    await api.delete(`/tags/${id}`);
  },

  // Tasks
  getTasks: async (filters?: {
    status?: string;
    priority?: string;
    categoryId?: string;
    search?: string;
  }): Promise<Task[]> => {
    const response = await api.get<Task[]>("/tasks", { params: filters });
    return response.data;
  },
  getTask: async (id: string): Promise<Task> => {
    const response = await api.get<Task>(`/tasks/${id}`);
    return response.data;
  },
  createTask: async (payload: CreateTaskPayload): Promise<Task> => {
    const response = await api.post<Task>("/tasks", payload);
    return response.data;
  },
  updateTask: async (id: string, payload: UpdateTaskPayload): Promise<Task> => {
    const response = await api.put<Task>(`/tasks/${id}`, payload);
    return response.data;
  },
  deleteTask: async (id: string): Promise<void> => {
    await api.delete(`/tasks/${id}`);
  },
  aiPrioritizeTask: async (id: string): Promise<Task> => {
    const response = await api.post<Task>(`/tasks/${id}/ai-prioritize`);
    return response.data;
  },

  // Subtasks
  addSubtask: async (taskId: string, title: string): Promise<Subtask> => {
    const response = await api.post<Subtask>(`/tasks/${taskId}/subtasks`, { title });
    return response.data;
  },
  updateSubtask: async (
    taskId: string,
    subtaskId: string,
    payload: { title?: string; isCompleted?: boolean }
  ): Promise<Subtask> => {
    const response = await api.put<Subtask>(`/tasks/${taskId}/subtasks/${subtaskId}`, payload);
    return response.data;
  },
  deleteSubtask: async (taskId: string, subtaskId: string): Promise<void> => {
    await api.delete(`/tasks/${taskId}/subtasks/${subtaskId}`);
  },
};

// TanStack Query Hooks

// Categories
export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: tasksApi.getCategories,
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ name, color }: { name: string; color?: string }) =>
      tasksApi.createCategory(name, color),
    onSuccess: (newCategory) => {
      queryClient.setQueryData<Category[]>(["categories"], (old = []) => [...old, newCategory]);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
  });
}

// Tags
export function useTags() {
  return useQuery({
    queryKey: ["tags"],
    queryFn: tasksApi.getTags,
  });
}

export function useCreateTag() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ name, color }: { name: string; color?: string }) =>
      tasksApi.createTag(name, color),
    onSuccess: (newTag) => {
      queryClient.setQueryData<Tag[]>(["tags"], (old = []) => [...old, newTag]);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["tags"] });
    },
  });
}

// Tasks
export function useTasks(filters?: {
  status?: string;
  priority?: string;
  categoryId?: string;
  search?: string;
}) {
  return useQuery({
    queryKey: ["tasks", filters],
    queryFn: () => tasksApi.getTasks(filters),
  });
}

export function useTask(id: string) {
  return useQuery({
    queryKey: ["task", id],
    queryFn: () => tasksApi.getTask(id),
    enabled: id !== "new" && !!id,
  });
}

export function useCreateTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateTaskPayload) => tasksApi.createTask(payload),
    onSuccess: (newTask: Task) => {
      queryClient.setQueriesData<Task[]>({ queryKey: ["tasks"] }, (old = []) => {
        return [newTask, ...old];
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["calendar"] });
    },
  });
}

export function useUpdateTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateTaskPayload }) =>
      tasksApi.updateTask(id, payload),
    onMutate: async ({ id, payload }) => {
      // Cancel active queries
      await queryClient.cancelQueries({ queryKey: ["tasks"] });
      await queryClient.cancelQueries({ queryKey: ["task", id] });

      // Snapshot previous values
      const previousTasks = queryClient.getQueriesData<Task[]>({ queryKey: ["tasks"] });
      const previousTask = queryClient.getQueryData<Task>(["task", id]);

      // Optimistically update single task detail
      if (previousTask) {
        queryClient.setQueryData(["task", id], {
          ...previousTask,
          ...payload,
        });
      }

      // Get all queries matching ["tasks"] from cache and update individually
      const queries = queryClient.getQueryCache().findAll({ queryKey: ["tasks"] });
      queries.forEach((query) => {
        const queryKey = query.queryKey;
        const filters = queryKey[1] as any;

        queryClient.setQueryData<Task[]>(queryKey, (old) => {
          if (!old) return old;
          return old
            .map((task: Task) => {
              if (task.id !== id) return task;
              const updated = { ...task, ...payload };

              // Check if updated task violates list filters
              if (filters) {
                if (filters.categoryId !== undefined && updated.categoryId !== filters.categoryId) {
                  return null;
                }
                if (filters.priority !== undefined && updated.priority !== filters.priority) {
                  return null;
                }
              }
              return updated;
            })
            .filter((t): t is Task => t !== null);
        });
      });

      return { previousTasks, previousTask };
    },
    onError: (err, { id }, context) => {
      // Rollback modified caches
      if (context?.previousTask) {
        queryClient.setQueryData(["task", id], context.previousTask);
      }
      if (context?.previousTasks) {
        context.previousTasks.forEach(([queryKey, queryData]) => {
          queryClient.setQueryData(queryKey, queryData);
        });
      }
    },
    onSuccess: (data: Task, { id }) => {
      // Direct cache updates with final backend response (includes updated AI fields, etc.)
      queryClient.setQueryData(["task", id], data);
      queryClient.setQueriesData<Task[]>({ queryKey: ["tasks"] }, (old) => {
        if (!old) return old;
        return old.map((t: Task) => (t.id === id ? data : t));
      });
    },
    onSettled: (data, err, { id }) => {
      // Background refetches to verify server side ordering and sync
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["task", id] });
      queryClient.invalidateQueries({ queryKey: ["calendar"] });
    },
  });
}

export function useDeleteTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => tasksApi.deleteTask(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ["tasks"] });
      const previousTasks = queryClient.getQueriesData<Task[]>({ queryKey: ["tasks"] });

      // Optimistically remove from lists
      queryClient.setQueriesData<Task[]>({ queryKey: ["tasks"] }, (old) => {
        if (!old) return old;
        return old.filter((t: Task) => t.id !== id);
      });

      return { previousTasks };
    },
    onError: (err, id, context) => {
      if (context?.previousTasks) {
        context.previousTasks.forEach(([queryKey, queryData]) => {
          queryClient.setQueryData(queryKey, queryData);
        });
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["calendar"] });
    },
  });
}

export function useAiPrioritizeTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => tasksApi.aiPrioritizeTask(id),
    onSuccess: (data: Task) => {
      // Direct cache update with AI response
      queryClient.setQueryData(["task", data.id], data);
      queryClient.setQueriesData<Task[]>({ queryKey: ["tasks"] }, (old) => {
        if (!old) return old;
        return old.map((t: Task) => (t.id === data.id ? data : t));
      });
    },
    onSettled: (data) => {
      if (data) {
        queryClient.invalidateQueries({ queryKey: ["tasks"] });
        queryClient.invalidateQueries({ queryKey: ["task", data.id] });
      }
    },
  });
}

// Subtasks
export function useAddSubtask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ taskId, title }: { taskId: string; title: string }) =>
      tasksApi.addSubtask(taskId, title),
    onSuccess: (newSubtask: Subtask, { taskId }) => {
      // Direct cache update for the single task detail view
      queryClient.setQueryData<Task>(["task", taskId], (old) => {
        if (!old) return old;
        return {
          ...old,
          subtasks: [...old.subtasks, newSubtask],
        };
      });

      // Direct cache update for lists
      queryClient.setQueriesData<Task[]>({ queryKey: ["tasks"] }, (old) => {
        if (!old) return old;
        return old.map((t: Task) => {
          if (t.id !== taskId) return t;
          return {
            ...t,
            subtasks: [...t.subtasks, newSubtask],
          };
        });
      });
    },
    onSettled: (data, err, { taskId }) => {
      queryClient.invalidateQueries({ queryKey: ["task", taskId] });
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });
}

export function useUpdateSubtask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      taskId,
      subtaskId,
      payload,
    }: {
      taskId: string;
      subtaskId: string;
      payload: { title?: string; isCompleted?: boolean };
    }) => tasksApi.updateSubtask(taskId, subtaskId, payload),
    onMutate: async ({ taskId, subtaskId, payload }) => {
      await queryClient.cancelQueries({ queryKey: ["tasks"] });
      await queryClient.cancelQueries({ queryKey: ["task", taskId] });

      const previousTasks = queryClient.getQueriesData<Task[]>({ queryKey: ["tasks"] });
      const previousTask = queryClient.getQueryData<Task>(["task", taskId]);

      // Optimistically update task detail subtask
      if (previousTask) {
        queryClient.setQueryData(["task", taskId], {
          ...previousTask,
          subtasks: previousTask.subtasks.map((s: Subtask) =>
            s.id === subtaskId ? { ...s, ...payload } : s
          ),
        });
      }

      // Optimistically update lists subtask
      queryClient.setQueriesData<Task[]>({ queryKey: ["tasks"] }, (old) => {
        if (!old) return old;
        return old.map((t: Task) => {
          if (t.id !== taskId) return t;
          return {
            ...t,
            subtasks: t.subtasks.map((s: Subtask) =>
              s.id === subtaskId ? { ...s, ...payload } : s
            ),
          };
        });
      });

      return { previousTasks, previousTask };
    },
    onError: (err, { taskId }, context) => {
      if (context?.previousTask) {
        queryClient.setQueryData(["task", taskId], context.previousTask);
      }
      if (context?.previousTasks) {
        context.previousTasks.forEach(([queryKey, queryData]) => {
          queryClient.setQueryData(queryKey, queryData);
        });
      }
    },
    onSuccess: (updatedSubtask: Subtask, { taskId }) => {
      // Direct cache update with server data
      queryClient.setQueryData<Task>(["task", taskId], (old) => {
        if (!old) return old;
        return {
          ...old,
          subtasks: old.subtasks.map((s: Subtask) => (s.id === updatedSubtask.id ? updatedSubtask : s)),
        };
      });

      queryClient.setQueriesData<Task[]>({ queryKey: ["tasks"] }, (old) => {
        if (!old) return old;
        return old.map((t: Task) => {
          if (t.id !== taskId) return t;
          return {
            ...t,
            subtasks: t.subtasks.map((s: Subtask) => (s.id === updatedSubtask.id ? updatedSubtask : s)),
          };
        });
      });
    },
    onSettled: (data, err, { taskId }) => {
      queryClient.invalidateQueries({ queryKey: ["task", taskId] });
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });
}

export function useDeleteSubtask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ taskId, subtaskId }: { taskId: string; subtaskId: string }) =>
      tasksApi.deleteSubtask(taskId, subtaskId),
    onMutate: async ({ taskId, subtaskId }) => {
      await queryClient.cancelQueries({ queryKey: ["tasks"] });
      await queryClient.cancelQueries({ queryKey: ["task", taskId] });

      const previousTasks = queryClient.getQueriesData<Task[]>({ queryKey: ["tasks"] });
      const previousTask = queryClient.getQueryData<Task>(["task", taskId]);

      // Optimistically remove subtask from detail view
      if (previousTask) {
        queryClient.setQueryData(["task", taskId], {
          ...previousTask,
          subtasks: previousTask.subtasks.filter((s: Subtask) => s.id !== subtaskId),
        });
      }

      // Optimistically remove subtask from lists
      queryClient.setQueriesData<Task[]>({ queryKey: ["tasks"] }, (old) => {
        if (!old) return old;
        return old.map((t: Task) => {
          if (t.id !== taskId) return t;
          return {
            ...t,
            subtasks: t.subtasks.filter((s: Subtask) => s.id !== subtaskId),
          };
        });
      });

      return { previousTasks, previousTask };
    },
    onError: (err, { taskId }, context) => {
      if (context?.previousTask) {
        queryClient.setQueryData(["task", taskId], context.previousTask);
      }
      if (context?.previousTasks) {
        context.previousTasks.forEach(([queryKey, queryData]) => {
          queryClient.setQueryData(queryKey, queryData);
        });
      }
    },
    onSettled: (data, err, { taskId }) => {
      queryClient.invalidateQueries({ queryKey: ["task", taskId] });
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });
}
