import { View, Pressable, ActivityIndicator } from "react-native";
import { Card } from "@/components/ui/card";
import { ThemedText } from "@/components/themed-text";
import { useTheme } from "@/hooks/use-theme";
import { useRouter } from "expo-router";
import { CalendarAgendaItem } from "@/api/calendar";
import MaterialDesignIcons from "@react-native-vector-icons/material-design-icons";

interface TodayAgendaProps {
  agenda: CalendarAgendaItem[];
  isLoading: boolean;
}

export function TodayAgenda({ agenda, isLoading }: TodayAgendaProps) {
  const theme = useTheme();
  const router = useRouter();

  return (
    <Card variant="default" className="rounded-2xl mb-4 p-4">
      <View className="flex-row items-center justify-between mb-3">
        <View className="flex-row items-center">
          <MaterialDesignIcons name="calendar-today" size={18} color={theme.primary} style={{ marginRight: 6 }} />
          <ThemedText type="sectionTitle" themeColor="text" className="text-sm font-bold">
            Today's Agenda
          </ThemedText>
        </View>
        <Pressable onPress={() => router.push("/calendar")} className="active:opacity-75">
          <ThemedText type="smallBold" themeColor="primary" className="text-xs">
            Open Agenda
          </ThemedText>
        </Pressable>
      </View>

      {isLoading ? (
        <ActivityIndicator size="small" color={theme.primary} className="py-4" />
      ) : agenda.length > 0 ? (
        <View className="gap-2">
          {agenda.slice(0, 3).map((item) => (
            <View
              key={item.id}
              className="flex-row items-center justify-between p-3 rounded-xl border"
              style={{
                backgroundColor: theme.backgroundElement,
                borderColor: theme.border,
              }}
            >
              <View className="flex-row items-center flex-1 mr-2">
                <View
                  className="w-8 h-8 rounded-full items-center justify-center mr-2.5"
                  style={{ backgroundColor: theme.primarySoft }}
                >
                  <MaterialDesignIcons
                    name={item.isGoogleEvent ? "google" : "checkbox-marked-circle-outline"}
                    size={16}
                    color={theme.primary}
                  />
                </View>

                <View className="flex-1">
                  <ThemedText type="default" themeColor="text" className="text-sm font-medium" numberOfLines={1}>
                    {item.title}
                  </ThemedText>
                  {/* {item.start && (
                    <ThemedText type="small" themeColor="textSecondary" className="text-xs">
                      {new Date(item.start).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </ThemedText>
                  )} */}
                </View>
              </View>

              {item.category && (
                <View
                  className="px-2 py-0.5 rounded-md"
                  style={{ backgroundColor: item.category.color || theme.primarySoft }}
                >
                  <ThemedText type="smallBold" style={{ color: theme.text, fontSize: 10 }}>
                    {item.category.name}
                  </ThemedText>
                </View>
              )}
            </View>
          ))}
        </View>
      ) : (
        <View className="items-center py-4">
          <MaterialDesignIcons name="calendar-blank-outline" size={32} color={theme.textSecondary} style={{ marginBottom: 4 }} />
          <ThemedText type="small" themeColor="textSecondary" className="text-center text-xs">
            No events or scheduled tasks for today.
          </ThemedText>
        </View>
      )}
    </Card>
  );
}
