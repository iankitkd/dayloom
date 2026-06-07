import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

const notes = [
  'Weekly planning ideas',
  'Book notes and decisions',
  'Personal operating principles',
];

export default function NotesScreen() {
  return (
    <ThemedView className="flex-1">
      <ScrollView contentContainerClassName="items-center">
        <SafeAreaView className="w-full max-w-[720px] gap-4 px-6 pb-28 pt-6">
          <ThemedText type="label" themeColor="primary">
            Second brain
          </ThemedText>
          <ThemedText type="subtitle">Notes</ThemedText>
          <ThemedText themeColor="textSecondary">
            A quiet starting point for memory, reflection, and AI-searchable context.
          </ThemedText>

          <ThemedView background="backgroundElement" className="min-h-[180px] gap-4 rounded-2xl p-4">
            <ThemedText type="sectionTitle">Daily note</ThemedText>
            <ThemedText themeColor="textSecondary">
              What matters today? Capture thoughts, decisions, and the context future you will need.
            </ThemedText>
          </ThemedView>

          <View className="gap-2">
            {notes.map((note) => (
              <ThemedView key={note} background="primarySoft" className="rounded-2xl p-4">
                <ThemedText type="smallBold">{note}</ThemedText>
              </ThemedView>
            ))}
          </View>
        </SafeAreaView>
      </ScrollView>
    </ThemedView>
  );
}
