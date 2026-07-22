import React from "react";
import { View } from "react-native";
import { ThemedText } from "@/components/themed-text";
import { useTheme } from "@/hooks/use-theme";
import { useAuthStore } from "@/store/auth.store";
import MaterialDesignIcons from "@react-native-vector-icons/material-design-icons";

export function DashboardHeader() {
  const user = useAuthStore((s) => s.user);
  const theme = useTheme();

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const greetingIcon = hour < 12 ? "weather-sunny" : hour < 18 ? "weather-sunset" : "weather-night";
  const todayFormatted = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  });

  return (
    <View className="mb-4 flex-row items-center justify-between">
      <View>
        <View className="flex-row items-center mb-1">
          <MaterialDesignIcons
            name={greetingIcon}
            size={18}
            color={theme.primary}
            style={{ marginRight: 6 }}
          />
          <ThemedText
            type="smallBold"
            themeColor="textSecondary"
            className="text-xs uppercase tracking-wider"
          >
            {todayFormatted}
          </ThemedText>
        </View>
        <ThemedText type="sectionTitle" themeColor="text" className="text-xl font-bold">
          {greeting}, {user?.firstName || user?.email?.split("@")[0] || "User"}
        </ThemedText>
      </View>
    </View>
  );
}
