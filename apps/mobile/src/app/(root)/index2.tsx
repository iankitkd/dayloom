import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";

const focusBlocks = [
  { label: "Calendar", value: "3 planned", tone: "primarySoft" },
  { label: "Tasks", value: "7 open", tone: "accentSoft" },
  { label: "Habits", value: "4 tracked", tone: "backgroundElement" },
] as const;

const agenda = [
  { time: "09:00", title: "Review priorities", detail: "AI prep for the day" },
  { time: "13:30", title: "Deep work block", detail: "Product roadmap notes" },
  {
    time: "18:00",
    title: "Habit check-in",
    detail: "Health, money, reflection",
  },
];

export default function HomeScreen() {
  return (
    <ThemedView className="flex-1">
      <ScrollView contentContainerClassName="flex-grow items-center">
        <SafeAreaView className="w-full max-w-180 flex-1 gap-6 px-6 pb-28 pt-6">
          <View className="gap-4">
            <View className="gap-2">
              <ThemedText type="label" themeColor="primary">
                Life command center
              </ThemedText>
              <ThemedText type="title">Today, organized.</ThemedText>
              <ThemedText themeColor="textSecondary">
                Dayloom will bring schedule, tasks, notes, habits, finances, and
                AI guidance into one calm daily workspace.
              </ThemedText>
            </View>
          </View>

          <View className="flex-row gap-2">
            {focusBlocks.map((item) => (
              <ThemedView
                key={item.label}
                background={item.tone}
                className="min-h-28 flex-1 justify-between rounded-2xl p-4"
              >
                <ThemedText type="label" themeColor="textSecondary">
                  {item.label}
                </ThemedText>
                <ThemedText type="metric">{item.value}</ThemedText>
              </ThemedView>
            ))}
          </View>

          <ThemedView
            background="backgroundElement"
            className="gap-4 rounded-2xl p-4"
          >
            <ThemedText type="sectionTitle">Daily flow</ThemedText>
            {agenda.map((item) => (
              <View
                key={`${item.time}-${item.title}`}
                className="flex-row items-start gap-4"
              >
                <ThemedText
                  type="smallBold"
                  themeColor="primary"
                  className="w-13"
                >
                  {item.time}
                </ThemedText>
                <View className="flex-1 gap-0.5">
                  <ThemedText type="smallBold">{item.title}</ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">
                    {item.detail}
                  </ThemedText>
                </View>
              </View>
            ))}
          </ThemedView>

          <ThemedView
            background="primarySoft"
            className="gap-2 rounded-2xl p-4"
          >
            <ThemedText type="sectionTitle">AI assistant</ThemedText>
            <ThemedText themeColor="textSecondary">
              Phase one sets the space for contextual planning. Next, this panel
              can turn notes, calendar events, and habits into suggested
              actions.
            </ThemedText>
          </ThemedView>
        </SafeAreaView>
      </ScrollView>
    </ThemedView>
  );
}
