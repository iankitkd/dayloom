import { api } from "./client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export type CalendarAgendaItem = {
  id: string;
  title: string;
  description: string;
  start: string;
  end: string;
  isGoogleEvent: boolean;
  isAllDay?: boolean;
  status?: string;
  priority?: string;
  isCompleted?: boolean;
  category?: {
    id: string;
    name: string;
    color: string | null;
  } | null;
  tags?: Array<{
    id: string;
    name: string;
    color: string | null;
  }>;
};

export const calendarApi = {
  getAgenda: async (startDate: string, endDate: string): Promise<CalendarAgendaItem[]> => {
    const response = await api.get<CalendarAgendaItem[]>("/calendar/agenda", {
      params: { startDate, endDate },
    });
    return response.data;
  },

  connectGoogle: async (payload: {
    serverAuthCode: string;
  }): Promise<{ success: boolean }> => {
    const response = await api.post<{ success: boolean }>("/calendar/connect", payload);
    return response.data;
  },

  disconnectGoogle: async (): Promise<{ success: boolean }> => {
    const response = await api.post<{ success: boolean }>("/calendar/disconnect");
    return response.data;
  },
};

// TanStack Query Hooks
export function useCalendarAgenda(startDate: string, endDate: string, enabled = true) {
  return useQuery({
    queryKey: ["calendar", "agenda", startDate, endDate],
    queryFn: () => calendarApi.getAgenda(startDate, endDate),
    enabled: enabled && !!startDate && !!endDate
  });
}

export function useConnectGoogle() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: calendarApi.connectGoogle,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["calendar"] });
      queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
    },
  });
}

export function useDisconnectGoogle() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: calendarApi.disconnectGoogle,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["calendar"] });
      queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
    },
  });
}
