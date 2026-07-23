import React, { useState, useRef } from "react";
import {
  TextInput,
  Pressable,
  ActivityIndicator,
  FlatList,
  View,
  ScrollView,
} from "react-native";
import { useRouter } from "expo-router";
import { ThemedView } from "@/components/themed-view";
import { ThemedText } from "@/components/themed-text";
import { MarkdownText } from "@/components/content/markdown-text";
import { useTheme } from "@/hooks/use-theme";
import MaterialDesignIcons from "@react-native-vector-icons/material-design-icons";
import { KeyboardStickyView, useKeyboardHandler } from "react-native-keyboard-controller";
import { scheduleOnRN } from "react-native-worklets";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useCopilotChat, CopilotChatMessage } from "@/api/ai";


const SUGGESTED_PROMPTS = [
  "What's on my schedule today?",
  "What are my highest priority tasks?",
  "Summarize my recent notes",
  "Give me my daily briefing",
  "Create a task to review my resume tomorrow",
  "Add a note about today's meeting",
  "How can I be more productive today?",
];

export default function CopilotScreen() {
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const [messages, setMessages] = useState<CopilotChatMessage[]>([]);
  const [query, setQuery] = useState("");
  const flatListRef = useRef<FlatList>(null);

  const [keyboardHeight, setKeyboardHeight] = useState(0);

  const copilotMutation = useCopilotChat();

  const scrollToBottom = () => {
    flatListRef.current?.scrollToEnd({ animated: true });
  };

  useKeyboardHandler({
    onEnd: (e) => {
      "worklet";
      scheduleOnRN(setKeyboardHeight, e.height);
      scheduleOnRN(scrollToBottom);
    },
  });

  const handleSendPrompt = async (textToSend: string) => {
    if (!textToSend.trim() || copilotMutation.isPending) return;

    const userMessage: CopilotChatMessage = {
      id: `msg-${Date.now()}-user`,
      role: "user",
      text: textToSend,
    };

    const apiPayload = [...messages, userMessage];
    setMessages(apiPayload);
    setQuery("");
    setTimeout(() => scrollToBottom(), 100);

    try {
      const response = await copilotMutation.mutateAsync(apiPayload);

      const aiMessage: CopilotChatMessage = {
        id: `msg-${Date.now()}-ai`,
        role: "assistant",
        text: response.text,
        sources: response.sources,
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch (error) {
      console.error("Copilot chat error:", error);
      const errorMessage: CopilotChatMessage = {
        id: `msg-${Date.now()}-error`,
        role: "assistant",
        text: "Sorry, I couldn't process your request right now. Please try again.",
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setTimeout(() => scrollToBottom(), 100);
    }
  };

  const renderMessage = ({ item }: { item: CopilotChatMessage }) => {
    const isUser = item.role === "user";

    return (
      <ThemedView className={`flex-row mb-4 w-full ${isUser ? "justify-end" : "justify-start"}`}>
        {!isUser && (
          <ThemedView
            className="w-7 h-7 rounded-full items-center justify-center mr-1 mt-1"
            style={{ backgroundColor: theme.primarySoft }}
          >
            <MaterialDesignIcons name="star-four-points" size={18} color={theme.text} />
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
            {isUser ? (
              <ThemedText
                type="default"
                themeColor="background"
                className="text-[15px] leading-5"
              >
                {item.text}
              </ThemedText>
            ) : (
              <MarkdownText content={item.text} themeColor="text" />
            )}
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
                    className="flex-row items-center border rounded-lg py-1 px-2 mr-1.5 mb-1.5 active:opacity-70"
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
      {/* Chat Messages List */}
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item, idx) => item.id || `msg-${idx}`}
        renderItem={renderMessage}
        contentContainerStyle={{
          padding: 16,
          paddingBottom: keyboardHeight + 0,
        }}
        ListHeaderComponent={
          renderMessage({
            item: {
              id: "welcome",
              role: "assistant",
              text: "Hello! I am your Dayloom AI Copilot. Ask me anything about your notes, tasks, or calendar schedule."
            }
          })
          // <ThemedView className="flex-row mb-4 w-full justify-start">
          //   <ThemedView
          //     className="w-7 h-7 rounded-full items-center justify-center mr-1 mt-1"
          //     style={{ backgroundColor: theme.primarySoft }}
          //   >
          //     <MaterialDesignIcons name="star-four-points" size={18} color={theme.text} />
          //   </ThemedView>
          //   <ThemedView className="flex-1 items-start">
          //     <ThemedView
          //       className="rounded-2xl px-4 py-3 max-w-[85%]"
          //       style={{ backgroundColor: theme.backgroundElement, borderColor: theme.border, borderWidth: 1 }}
          //     >
          //       <ThemedText type="default" themeColor="text" className="text-[15px] leading-5">
          //         Hello! I am your Dayloom AI Copilot. Ask me anything about your notes, tasks, or calendar schedule.
          //       </ThemedText>
          //     </ThemedView>
          //   </ThemedView>
          // </ThemedView>
        }
        ListFooterComponent={
          copilotMutation.isPending ? (
            <ThemedView className="flex-row mb-4">
              <ThemedView
                className="w-8 h-8 rounded-full items-center justify-center mr-2 mt-1"
                style={{ backgroundColor: theme.primary }}
              >
                <MaterialDesignIcons name="shimmer" size={18} color="#FFFFFF" />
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

      {/* Suggested Prompt Chips */}
      {messages.length === 0 && !copilotMutation.isPending && (
        <View className="px-3 pb-2">
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {SUGGESTED_PROMPTS.map((promptText, idx) => (
              <Pressable
                key={idx}
                onPress={() => handleSendPrompt(promptText)}
                style={{ backgroundColor: theme.backgroundElement, borderColor: theme.border }}
                className="border rounded-full px-3 py-1.5 mr-2 active:opacity-70"
              >
                <ThemedText type="small" themeColor="textSecondary">
                  {promptText}
                </ThemedText>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Input Bar */}
      <KeyboardStickyView offset={{ opened: (60 + insets.bottom), closed: 0 }}>
        <ThemedView className="flex-row gap-2 items-center p-3 border-t" background="backgroundElement" style={{ borderTopColor: theme.border }}>
          <TextInput
            style={{
              color: theme.text,
              borderColor: theme.border,
              borderWidth: 1,
              borderRadius: 20,
              height: 44,
              flex: 1,
              paddingHorizontal: 16,
              fontSize: 15,
            }}
            placeholder="Ask Copilot about notes, tasks..."
            placeholderTextColor={theme.textSecondary}
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={() => handleSendPrompt(query)}
            returnKeyType="send"
          />
          <Pressable
            onPress={() => handleSendPrompt(query)}
            disabled={!query.trim() || copilotMutation.isPending}
            className="w-10 h-10 rounded-full justify-center items-center"
            style={{ backgroundColor: query.trim() && !copilotMutation.isPending ? theme.primary : theme.border }}
          >
            <MaterialDesignIcons name="send" size={18} color={theme.background} />
          </Pressable>
        </ThemedView>
      </KeyboardStickyView>
    </ThemedView>
  );
}
