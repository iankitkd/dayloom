import React, { useState, useRef } from "react";
import {
  TextInput,
  Pressable,
  ActivityIndicator,
  FlatList
} from "react-native";
import { useRouter } from "expo-router";
import { ThemedView } from "@/components/themed-view";
import { ThemedText } from "@/components/themed-text";
import { notesApi, AskResponse } from "@/api/notes";
import { useTheme } from "@/hooks/use-theme";
import { AppHeader } from "@/components/app-header";
import MaterialDesignIcons from "@react-native-vector-icons/material-design-icons";
import { KeyboardStickyView, useKeyboardHandler } from "react-native-keyboard-controller";
import { scheduleOnRN } from "react-native-worklets";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type Message = {
  id: string;
  sender: "user" | "ai";
  text: string;
  sources?: AskResponse["sources"];
};

export default function AskAssistantScreen() {
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      sender: "ai",
      text: "Hello! I am your Dayloom Second Brain Assistant. Ask me anything about your notes, and I will search and synthesize an answer based on your knowledge base.",
    },
  ]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  const [keyboardHeight, setKeyboardHeight] = useState(0);

  const scrollToBottom = () => {
    flatListRef.current?.scrollToEnd({ animated: true });
  };

  useKeyboardHandler({
    onEnd: (e) => {
      'worklet';
      scheduleOnRN(setKeyboardHeight, e.height);
      scheduleOnRN(scrollToBottom);
    },
  });


  const handleSend = async () => {
    if (!query.trim() || loading) return;

    const userMessage: Message = {
      id: `msg-${Date.now()}-user`,
      sender: "user",
      text: query,
    };

    setMessages((prev) => [...prev, userMessage]);
    setQuery("");
    setLoading(true);

    // Auto-scroll to bottom
    setTimeout(() => scrollToBottom, 100);

    try {
      const result = await notesApi.askSecondBrain(userMessage.text);

      const aiMessage: Message = {
        id: `msg-${Date.now()}-ai`,
        sender: "ai",
        text: result.answer,
        sources: result.sources,
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch (error) {
      console.warn("AI Q&A failed:", error);
      const errorMessage: Message = {
        id: `msg-${Date.now()}-error`,
        sender: "ai",
        text: "Sorry, I couldn't query your Second Brain.",
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    }
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const isUser = item.sender === "user";

    return (
      <ThemedView className={`flex-row mb-5 w-full ${isUser ? "justify-end" : "justify-start"}`}>
        {!isUser && (
          <ThemedView
            className="w-7 h-7 rounded-full items-center justify-center mr-2 mt-1"
            style={{ backgroundColor: theme.primary }}
          >
            <MaterialDesignIcons name="shimmer" size={16} color="#FFFFFF" />
          </ThemedView>
        )}

        <ThemedView className={`flex-1 ${isUser ? "items-end" : "items-start"}`}>
          <ThemedView
            className="rounded-2xl px-4 py-3 max-w-[85%]"
            style={[
              isUser
                ? { backgroundColor: theme.primary }
                : { backgroundColor: theme.backgroundElement, borderColor: theme.border, borderWidth: 1 },
            ]}
          >
            <ThemedText
              type="default"
              themeColor={isUser ? "background" : "text"}
              className="text-[15px] leading-5"
            >
              {item.text}
            </ThemedText>
          </ThemedView>

          {/* Sources Section */}
          {item.sources && item.sources.length > 0 && (
            <ThemedView className="mt-2 pl-1 max-w-[85%]">
              <ThemedText type="smallBold" themeColor="textSecondary" className="text-xs mb-1">
                Sources retrieved:
              </ThemedText>
              <ThemedView className="flex-row flex-wrap">
                {item.sources.map((source) => (
                  <Pressable
                    key={source.id}
                    onPress={() => router.push(`/notes/${source.id}`)}
                    className="flex-row items-center border rounded-lg py-1 px-2 mr-1.5 mb-1.5 max-w-[160px] active:opacity-70"
                    style={{ borderColor: theme.primary }}
                  >
                    <MaterialDesignIcons name="text-box-multiple" size={12} color={theme.primary} className="mr-1" />
                    <ThemedText type="small" themeColor="primary" className="text-[11px]" numberOfLines={1}>
                      {source.title} ({Math.round(source.similarity * 100)}%)
                    </ThemedText>
                  </Pressable>
                ))}
              </ThemedView>
            </ThemedView>
          )}
        </ThemedView>
      </ThemedView>
    );
  };

  return (
    <ThemedView className="flex-1">
      {/* Navigation Bar */}
      <AppHeader title="Second Brain Q&A" titleAllign="center" showBack={true} showBorder={true} />

      {/* Chat List */}
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderMessage}
        contentContainerStyle={{
          padding: 16,
          paddingBottom: keyboardHeight + 0,
        }}
        ListFooterComponent={
          loading ? (
            <ThemedView className="flex-row mb-5">
              <ThemedView
                className="w-7 h-7 rounded-full items-center justify-center mr-2 mt-1"
                style={{ backgroundColor: theme.primary }}
              >
                <MaterialDesignIcons name="shimmer" size={16} color="#FFFFFF" />
              </ThemedView>
              <ThemedView
                className="rounded-2xl px-4 py-3 max-w-[85%]"
                style={{ backgroundColor: theme.backgroundElement, borderColor: theme.border, borderWidth: 1 }}
              >
                <ActivityIndicator size="small" color={theme.primary} />
              </ThemedView>
            </ThemedView>
          ) : null
        }
      />

      {/* Input Bar */}
      <KeyboardStickyView offset={{ opened: insets.bottom }}>
        <ThemedView className="flex-row items-center p-3 border-t" background="backgroundElement" style={{ borderTopColor: theme.border }}>
          <TextInput
            style={{ color: theme.text, borderColor: theme.border, borderWidth: 1, borderRadius: 20, height: 40, flex: 1, paddingHorizontal: 16, fontSize: 15, marginRight: 12 }}
            placeholder="Ask about your notes..."
            placeholderTextColor={theme.textSecondary}
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={handleSend}
            returnKeyType="send"
          />
          <Pressable
            onPress={handleSend}
            disabled={!query.trim() || loading}
            className="w-10 h-10 rounded-full justify-center items-center"
            style={{ backgroundColor: query.trim() && !loading ? theme.primary : theme.border }}
          >
            <MaterialDesignIcons name="send" size={18} color={theme.background} />
          </Pressable>
        </ThemedView>
      </KeyboardStickyView>
    </ThemedView>
  );
}