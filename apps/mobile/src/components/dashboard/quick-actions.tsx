import { View, Pressable } from "react-native";
import { ThemedText } from "@/components/themed-text";
import { useTheme } from "@/hooks/use-theme";
import { useRouter } from "expo-router";
import MaterialDesignIcons from "@react-native-vector-icons/material-design-icons";

interface QuickActionItem {
  id: string;
  label: string;
  icon: string;
  route: string;
  isPrimary?: boolean;
}

const QUICK_ACTIONS: QuickActionItem[] = [
  { id: "new-task", label: "New Task", icon: "plus", route: "/tasks/new", isPrimary: true },
  { id: "new-note", label: "New Note", icon: "note-plus-outline", route: "/notes/new" },
  { id: "copilot", label: "AI Copilot", icon: "robot-outline", route: "/copilot", isPrimary: true },
  { id: "notes", label: "Notes", icon: "text-box-search-outline", route: "/notes" },
];

export function QuickActions() {
  const theme = useTheme();
  const router = useRouter();

  return (
    <View className="mb-2">
      <ThemedText type="sectionTitle" themeColor="text" className="mb-3 text-sm font-bold">
        Quick Actions
      </ThemedText>

      <View className="flex-row justify-between mb-2">
        {QUICK_ACTIONS.map((action) => {
          const isPrimary = action.isPrimary;
          const bg = isPrimary ? theme.primarySoft : theme.backgroundSelected;
          const border = isPrimary ? theme.primary : theme.border;

          return (
            <Pressable
              key={action.id}
              className="flex-1 items-center active:opacity-75"
              onPress={() => router.push(action.route as any)}
            >
              <View
                className="w-14 h-14 rounded-2xl items-center justify-center mb-1.5 border"
                style={{
                  backgroundColor: bg,
                  borderColor: border,
                }}
              >
                <MaterialDesignIcons name={action.icon as any} size={22} color={theme.primary} />
              </View>
              <ThemedText type="smallBold" themeColor="text" className="text-center text-xs">
                {action.label}
              </ThemedText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
