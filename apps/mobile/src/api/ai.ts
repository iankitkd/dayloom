import { api } from "./client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export type CopilotChatMessage = {
  id?: string;
  role: "user" | "assistant";
  text: string;
  sources?: Array<{
    id: string;
    title: string;
    similarity: number;
  }>;
};

export type CopilotResponse = {
  text: string;
  sources?: Array<{
    id: string;
    title: string;
    similarity: number;
  }>;
};

export type DailySummaryResponse = {
  summary: string;
  cached: boolean;
};

export type SmartRecommendation = {
  id: string;
  taskId?: string;
  type: string;
  message: string;
};

export type SubtaskDecomposition = Array<{
  title: string;
}>;

export type PrioritizeTaskResponse = {
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  reason: string;
};

export const aiApi = {
  /**
   * Send multi-turn conversation messages to Dayloom Copilot.
   */
  chatCopilot: async (messages: CopilotChatMessage[]): Promise<CopilotResponse> => {
    const response = await api.post<CopilotResponse>("/ai/chat", { messages }, { timeout: 60000 });
    return response.data;
  },

  /**
   * Fetch daily productivity summary.
   */
  getDailySummary: async (force = false): Promise<DailySummaryResponse> => {
    const response = await api.get<DailySummaryResponse>("/ai/productivity-summary", {
      params: force ? { force: "true" } : {},
      timeout: 60000,
    });
    return response.data;
  },

  /**
   * Fetch smart context recommendations.
   */
  getRecommendations: async (): Promise<SmartRecommendation[]> => {
    const response = await api.get<SmartRecommendation[]>("/ai/recommendations", { timeout: 30000 });
    return response.data;
  },

  /**
   * Decompose task into subtasks.
   */
  decomposeTask: async (title: string, description?: string): Promise<SubtaskDecomposition> => {
    const response = await api.post<SubtaskDecomposition>(
      "/ai/tasks/decompose",
      { title, description },
      { timeout: 60000 }
    );
    return response.data;
  },

  /**
   * AI Task Prioritization recommendation.
   */
  prioritizeTask: async (title: string, description?: string): Promise<PrioritizeTaskResponse> => {
    const response = await api.post<PrioritizeTaskResponse>(
      "/ai/tasks/prioritize",
      { title, description },
      { timeout: 60000 }
    );
    return response.data;
  },
};

// TanStack Query Hooks
export function useDailySummary() {
  return useQuery({
    queryKey: ["ai", "daily-summary"],
    queryFn: () => aiApi.getDailySummary(false),
  });
}

export function useRefreshDailySummary() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => aiApi.getDailySummary(true),
    onSuccess: (data) => {
      queryClient.setQueryData(["ai", "daily-summary"], data);
    },
  });
}

export function useSmartRecommendations() {
  return useQuery({
    queryKey: ["ai", "recommendations"],
    queryFn: aiApi.getRecommendations,
  });
}

export function useCopilotChat() {
  return useMutation({
    mutationFn: (messages: CopilotChatMessage[]) => aiApi.chatCopilot(messages),
  });
}

export function useDecomposeTask() {
  return useMutation({
    mutationFn: ({ title, description }: { title: string; description?: string }) =>
      aiApi.decomposeTask(title, description),
  });
}

export function useAiPrioritizeTask() {
  return useMutation({
    mutationFn: ({ title, description }: { title: string; description?: string }) =>
      aiApi.prioritizeTask(title, description),
  });
}
