import { api } from "./client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export type Note = {
  id: string;
  title: string;
  content: any; // Can be string or block array JSON
  summary: string | null;
  createdAt: string;
  updatedAt: string;
  similarity?: number;
};

export type AskResponse = {
  answer: string;
  sources: Array<{
    id: string;
    title: string;
    similarity: number;
  }>;
};

export const notesApi = {
  /**
   * Fetch notes for the authenticated user, optionally matching search keyword.
   */
  getNotes: async (search?: string): Promise<Note[]> => {
    const response = await api.get<Note[]>("/notes", {
      params: search ? { search } : {},
    });
    return response.data;
  },

  /**
   * Fetch a single note details.
   */
  getNote: async (id: string): Promise<Note> => {
    const response = await api.get<Note>(`/notes/${id}`);
    return response.data;
  },

  /**
   * Create a text/markdown note.
   */
  createNote: async (title: string, content: any): Promise<Note> => {
    const response = await api.post<Note>("/notes", { title, content });
    return response.data;
  },

  /**
   * Update a note.
   */
  updateNote: async (id: string, title?: string, content?: any): Promise<Note> => {
    const response = await api.put<Note>(`/notes/${id}`, { title, content });
    return response.data;
  },

  /**
   * Delete a note.
   */
  deleteNote: async (id: string): Promise<void> => {
    await api.delete(`/notes/${id}`);
  },

  /**
   * Perform semantic search.
   */
  searchSemantic: async (query: string): Promise<Note[]> => {
    const response = await api.get<Note[]>("/notes/search/semantic", {
      params: { q: query },
    });
    return response.data;
  },

  /**
   * Query the AI contextual chat assistant.
   */
  askSecondBrain: async (query: string): Promise<AskResponse> => {
    const response = await api.post<AskResponse>("/notes/ask", { query });
    return response.data;
  },
};

// TanStack Query Hooks
export function useNotes(search?: string, isSemantic?: boolean) {
  return useQuery({
    queryKey: ["notes", search, isSemantic],
    queryFn: () => {
      if (isSemantic && search && search.trim().length > 0) {
        return notesApi.searchSemantic(search);
      }
      return notesApi.getNotes(search || undefined);
    },
  });
}

export function useNote(id: string) {
  return useQuery({
    queryKey: ["note", id],
    queryFn: () => notesApi.getNote(id),
    enabled: id !== "new" && !!id,
  });
}

export function useCreateNote() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ title, content }: { title: string; content: any }) =>
      notesApi.createNote(title, content),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notes"] });
    },
  });
}

export function useUpdateNote() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, title, content }: { id: string; title?: string; content?: any }) =>
      notesApi.updateNote(id, title, content),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["notes"] });
      queryClient.invalidateQueries({ queryKey: ["note", variables.id] });
    },
  });
}

export function useDeleteNote() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => notesApi.deleteNote(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notes"] });
    },
  });
}
