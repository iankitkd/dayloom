import {
  Tabs,
  TabList,
  TabTrigger,
  TabSlot,
  TabTriggerSlotProps,
  TabListProps,
} from 'expo-router/ui';
import { Pressable, View } from 'react-native';

import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';

export default function AppTabs() {
  return (
    <Tabs>
      <TabSlot style={{ height: '100%' }} />
      <TabList asChild>
        <CustomTabList>
          <TabTrigger name="today" href="/" asChild>
            <TabButton>Today</TabButton>
          </TabTrigger>
          <TabTrigger name="tasks" href="/tasks" asChild>
            <TabButton>Tasks</TabButton>
          </TabTrigger>
          <TabTrigger name="notes" href="/notes" asChild>
            <TabButton>Notes</TabButton>
          </TabTrigger>
          <TabTrigger name="insights" href="/insights" asChild>
            <TabButton>Insights</TabButton>
          </TabTrigger>
        </CustomTabList>
      </TabList>
    </Tabs>
  );
}

export function TabButton({ children, isFocused, ...props }: TabTriggerSlotProps) {
  return (
    <Pressable {...props} className="active:opacity-70">
      <ThemedView
        background={isFocused ? 'backgroundSelected' : 'backgroundElement'}
        className="rounded-2xl px-4 py-1">
        <ThemedText
          type="small"
          themeColor={isFocused ? 'primary' : 'textSecondary'}
          className={isFocused ? 'font-bold' : 'font-semibold'}>
          {children}
        </ThemedText>
      </ThemedView>
    </Pressable>
  );
}

export function CustomTabList(props: TabListProps) {
  return (
    <View
      {...props}
      className="absolute w-full flex-row items-center justify-center p-4">
      <ThemedView
        background="backgroundElement"
        className="w-full max-w-[720px] flex-row items-center gap-2 rounded-[32px] px-4 py-2">
        <ThemedText type="smallBold" className="mr-auto">
          Dayloom
        </ThemedText>

        {props.children}
      </ThemedView>
    </View>
  );
}
