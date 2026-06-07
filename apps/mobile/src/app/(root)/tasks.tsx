import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

const taskGroups = [
  { title: 'Now', items: ['Draft MVP plan', 'Confirm authentication flow'] },
  { title: 'Next', items: ['Design task capture', 'Map calendar assistant states'] },
  { title: 'Later', items: ['Manual finance ledger', 'Habit streak model'] },
];

export default function TasksScreen() {
  return (
    <ThemedView className="flex-1">
      <ScrollView contentContainerClassName="items-center">
        <SafeAreaView className="w-full max-w-[720px] gap-4 px-6 pb-28 pt-6">
          <ThemedText type="label" themeColor="primary">
            Productivity system
          </ThemedText>
          <ThemedText type="subtitle">Tasks</ThemedText>
          <ThemedText themeColor="textSecondary">
            A simple capture-first view for the MVP. The first real workflows can layer priorities,
            schedule suggestions, and AI summaries on top.
          </ThemedText>

          {taskGroups.map((group) => (
            <ThemedView key={group.title} background="backgroundElement" className="gap-4 rounded-2xl p-4">
              <ThemedText type="sectionTitle">{group.title}</ThemedText>
              {group.items.map((item) => (
                <View key={item} className="flex-row items-center gap-2">
                  <View className="h-[18px] w-[18px] rounded-md border-2 border-[#1F6F55]" />
                  <ThemedText>{item}</ThemedText>
                </View>
              ))}
            </ThemedView>
          ))}
        </SafeAreaView>
      </ScrollView>
    </ThemedView>
  );
}
