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
    onSuccess: () => {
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
    onSuccess: () => {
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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });
}

export function useUpdateTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateTaskPayload }) =>
      tasksApi.updateTask(id, payload),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["task", variables.id] });
    },
  });
}

export function useDeleteTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => tasksApi.deleteTask(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });
}

export function useAiPrioritizeTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => tasksApi.aiPrioritizeTask(id),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["task", data.id] });
    },
  });
}

// Subtasks
export function useAddSubtask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ taskId, title }: { taskId: string; title: string }) =>
      tasksApi.addSubtask(taskId, title),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["task", variables.taskId] });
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
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["task", variables.taskId] });
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });
}

export function useDeleteSubtask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ taskId, subtaskId }: { taskId: string; subtaskId: string }) =>
      tasksApi.deleteSubtask(taskId, subtaskId),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["task", variables.taskId] });
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });
}
