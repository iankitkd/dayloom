import React from "react";
import { View, Pressable } from "react-native";
import { Card } from "@/components/ui/card";
import { ThemedText } from "@/components/themed-text";
import { useTheme } from "@/hooks/use-theme";
import { useRouter } from "expo-router";
import MaterialDesignIcons from "@react-native-vector-icons/material-design-icons";

interface MetricsGridProps {
  pendingTasksCount: number;
  priorityTasksCount: number;
  notesCount: number;
  agendaCount: number;
}

interface MetricItem {
  id: string;
  label: string;
  count: number;
  icon: string;
  iconBg: string;
  iconColor: string;
  route: string;
}

export function MetricsGrid({
  pendingTasksCount,
  priorityTasksCount,
  notesCount,
  agendaCount,
}: MetricsGridProps) {
  const theme = useTheme();
  const router = useRouter();

  const metrics: MetricItem[] = [
    {
      id: "pending-tasks",
      label: "Pending Tasks",
      count: pendingTasksCount,
      icon: "checkbox-marked-outline",
      iconBg: theme.primarySoft,
      iconColor: theme.primary,
      route: "/tasks",
    },
    {
      id: "priority-focus",
      label: "Priority Focus",
      count: priorityTasksCount,
      icon: "alert-circle-outline",
      iconBg: theme.accentSoft,
      iconColor: theme.accent,
      route: "/tasks",
    },
    {
      id: "notes",
      label: "Notes",
      count: notesCount,
      icon: "notebook-outline",
      iconBg: theme.backgroundSelected,
      iconColor: theme.primary,
      route: "/notes",
    },
    {
      id: "agenda",
      label: "Today Agenda",
      count: agendaCount,
      icon: "calendar-month-outline",
      iconBg: theme.primarySoft,
      iconColor: theme.primary,
      route: "/calendar",
    },
  ];

  return (
    <View className="flex-row flex-wrap gap-3 mb-4">
      {metrics.map((metric) => (
        <Pressable
          key={metric.id}
          onPress={() => router.push(metric.route as any)}
          className="flex-1 min-w-[45%] active:opacity-70"
        >
          <Card variant="default" className="rounded-2xl p-3">
            <View className="flex-row items-center justify-between mb-2">
              <ThemedText type="small" themeColor="textSecondary" className="text-xs">
                {metric.label}
              </ThemedText>
              <View
                className="w-8 h-8 rounded-full items-center justify-center"
                style={{ backgroundColor: metric.iconBg }}
              >
                <MaterialDesignIcons name={metric.icon as any} size={18} color={metric.iconColor} />
              </View>
            </View>
            <ThemedText type="subtitle" themeColor="text" className="text-xl font-bold">
              {metric.count}
            </ThemedText>
          </Card>
        </Pressable>
      ))}
    </View>
  );
}
