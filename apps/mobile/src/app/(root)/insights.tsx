import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

const metrics = [
  { label: 'Focus score', value: '74' },
  { label: 'Habit momentum', value: '5d' },
  { label: 'Manual spend', value: '$128' },
];

export default function InsightsScreen() {
  return (
    <ThemedView className="flex-1">
      <ScrollView contentContainerClassName="items-center">
        <SafeAreaView className="w-full max-w-[720px] gap-4 px-6 pb-28 pt-6">
          <ThemedText type="label" themeColor="primary">
            Assistant and analytics
          </ThemedText>
          <ThemedText type="subtitle">Insights</ThemedText>
          <ThemedText themeColor="textSecondary">
            Early analytics placeholders for productivity, habits, and manual finance tracking.
          </ThemedText>

          <View className="flex-row gap-2">
            {metrics.map((metric) => (
              <ThemedView
                key={metric.label}
                background="backgroundElement"
                className="min-h-[104px] flex-1 justify-between rounded-2xl p-4">
                <ThemedText type="label" themeColor="textSecondary">
                  {metric.label}
                </ThemedText>
                <ThemedText type="metric">{metric.value}</ThemedText>
              </ThemedView>
            ))}
          </View>

          <ThemedView background="accentSoft" className="gap-2 rounded-2xl p-4">
            <ThemedText type="sectionTitle">Suggested next action</ThemedText>
            <ThemedText themeColor="textSecondary">
              Protect one deep work block before adding more tasks. Your schedule is already dense
              enough for the afternoon.
            </ThemedText>
          </ThemedView>
        </SafeAreaView>
      </ScrollView>
    </ThemedView>
  );
}
