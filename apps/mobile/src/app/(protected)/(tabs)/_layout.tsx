import { Tabs, useRouter } from "expo-router";
import { useTheme } from "@/hooks/use-theme";
import { AppHeader } from "@/components/app-header";
import { Pressable, View } from "react-native";
import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';

export default function TabsLayout() {
  const theme = useTheme();
  const router = useRouter();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textSecondary,
        tabBarStyle: {
          backgroundColor: theme.backgroundElement,
          borderTopColor: theme.border,
          elevation: 0,
          shadowOpacity: 0,
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },
        // headerStyle: {
        //   backgroundColor: theme.background,
        //   borderBottomColor: theme.border,
        //   borderBottomWidth: 1,
        //   elevation: 0,
        //   shadowOpacity: 0,
        // },
        // headerTitleAlign: "left",
        // headerRight: () => <ProfileButton />,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Dashboard",
          // headerTitle: () => (
          //   <ThemedText type="subtitle" themeColor="text">
          //     Dayloom
          //   </ThemedText>
          // ),
          header: () => (
            <AppHeader title="Dayloom" showProfile={true} />
          ),
          tabBarLabel: "Dashboard",
          tabBarIcon: ({ color, focused }) => (
            <MaterialDesignIcons
              name={focused ? "view-grid" : "view-grid-outline"}
              size={24}
              color={color}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="tasks"
        options={{
          title: "Tasks",
          header: () => (
            <AppHeader title="Tasks" showProfile={true} />
          ),
          tabBarLabel: "Tasks",
          tabBarIcon: ({ color, focused }) => (
            <MaterialDesignIcons
              name={focused ? "checkbox-marked" : "checkbox-marked-outline"}
              size={24}
              color={color}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="copilot"
        options={{
          title: "Copilot",
          header: () => (
            <AppHeader title="Copilot" showProfile={true} showBorder={true} />
          ),
          tabBarIcon: ({ color, focused }) => (
            <MaterialDesignIcons
              name={focused ? "star-four-points" : "star-four-points-outline"}
              size={24}
              color={color}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="calendar"
        options={{
          title: "Calendar",
          header: () => (
            <AppHeader title="Calendar" showProfile={true} />
          ),
          tabBarLabel: "Calendar",
          tabBarIcon: ({ color, focused }) => (
            <MaterialDesignIcons
              name={focused ? "calendar" : "calendar-blank-outline"}
              size={24}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="notes"
        options={{
          title: "Notes",
          header: () => (
            <AppHeader
              title="Notes"
              showProfile={true}
            // right={
            //   <View>
            //     <Pressable
            //       onPress={() => router.push("/copilot")}
            //       className="mr-3 active:opacity-70"
            //     >
            //       <MaterialDesignIcons name="shimmer" size={22} color={theme.primary} />
            //     </Pressable>
            //   </View>
            // }
            />
          ),
          tabBarLabel: "Notes",
          tabBarIcon: ({ color, focused }) => (
            <MaterialDesignIcons
              name={focused ? "note" : "note-outline"}
              size={24}
              color={color}
            />
          ),
        }}
      />
    </Tabs>
  );
}
