import React from "react";
import { ScrollView } from "react-native";
import { ThemedView } from "@/components/themed-view";
import { useCalendarAgenda } from "@/api/calendar";
import { useTasks } from "@/api/tasks";
import { useNotes } from "@/api/notes";

// Dashboard Sub-components
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { MetricsGrid } from "@/components/dashboard/metrics-grid";
import { DailyBriefingCard } from "@/components/dashboard/daily-briefing-card";
import { TodayAgenda } from "@/components/dashboard/today-agenda";
import { FocusTasks } from "@/components/dashboard/focus-tasks";
import { QuickActions } from "@/components/dashboard/quick-actions";

export default function DashboardScreen() {
  const todayStr = new Date().toISOString().split("T")[0];

  // Domain Queries with Automatic Cache Invalidation Synchronization
  const { data: tasks = [], isLoading: tasksLoading } = useTasks();
  const { data: notes = [] } = useNotes();
  const { data: agenda = [], isLoading: agendaLoading } = useCalendarAgenda(todayStr, todayStr);

  // Derived Statistics
  const pendingTasks = tasks.filter((t) => !t.isCompleted);
  const priorityTasks = pendingTasks.filter((t) => t.priority === "HIGH" || t.priority === "URGENT");
  const topFocusTasks = pendingTasks.slice(0, 3);

  return (
    <ThemedView className="flex-1 py-2 px-4">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 24 }}>
        {/* Dynamic Greeting Header */}
        <DashboardHeader />

        {/* Metric Counter Cards Grid */}
        <MetricsGrid
          pendingTasksCount={pendingTasks.length}
          priorityTasksCount={priorityTasks.length}
          notesCount={notes.length}
          agendaCount={agenda.length}
        />

        {/* AI Daily Briefing Card with Integrated Smart Focus Tips */}
        <DailyBriefingCard />

        {/* Today's Agenda Preview Widget (Time-bound events first) */}
        <TodayAgenda agenda={agenda} isLoading={agendaLoading} />

        {/* Today's Priority Focus Tasks Widget */}
        <FocusTasks tasks={topFocusTasks} isLoading={tasksLoading} />

        {/* Quick Actions Grid */}
        <QuickActions />
      </ScrollView>
    </ThemedView>
  );
}
