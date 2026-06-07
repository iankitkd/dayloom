import { useAuthStore } from "@/store/auth.store";
import { View, Text, TouchableOpacity } from "react-native";

export default function HomeScreen() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  return (
    <View className="flex-1 bg-white dark:bg-black px-6 justify-center">
      <Text className="text-4xl font-bold text-black dark:text-white">
        Dayloom
      </Text>

      <Text className="mt-4 text-gray-500">Welcome {user?.email}</Text>

      <TouchableOpacity
        onPress={logout}
        className="bg-red-500 mt-8 rounded-xl p-4"
      >
        <Text className="text-white text-center">Logout</Text>
      </TouchableOpacity>
    </View>
  );
}
