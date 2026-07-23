import React from "react";
import { View } from "react-native";
import { Skeleton } from "../ui/skeleton";
import { useTheme } from "@/hooks/use-theme";

export function CalendarAgendaSkeleton() {
  const theme = useTheme();

  return (
    <View className="gap-2.5 py-2">
      {[1, 2, 3].map((key) => (
        <View
          key={key}
          className="flex-row items-center justify-between p-3.5 rounded-xl border"
          style={{
            backgroundColor: theme.backgroundElement,
            borderColor: theme.border,
          }}
        >
          <View className="flex-row items-center flex-1 mr-2">
            <Skeleton width={36} height={36} borderRadius={18} className="mr-3" />
            <View className="flex-1 gap-1.5">
              <Skeleton width="70%" height={15} borderRadius={4} />
              <Skeleton width="40%" height={12} borderRadius={4} />
            </View>
          </View>
          <Skeleton width={60} height={22} borderRadius={11} />
        </View>
      ))}
    </View>
  );
}
