import React, { useState, useEffect } from "react";
import { Modal, View, Pressable, StyleSheet, KeyboardAvoidingView, Platform } from "react-native";
import { ThemedText } from "../themed-text";
import { TextInput } from "../ui/text-input";
import { Button } from "../ui/button";
import { useTheme } from "@/hooks/use-theme";
import MaterialDesignIcons from "@react-native-vector-icons/material-design-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface CreateTagModalProps {
  visible: boolean;
  onClose: () => void;
  onCreate: (name: string) => void;
}

export function CreateTagModal({
  visible,
  onClose,
  onCreate,
}: CreateTagModalProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [name, setName] = useState("");

  // Reset tag name when shown/hidden
  useEffect(() => {
    if (visible) {
      setName("");
    }
  }, [visible]);

  const handleCreate = () => {
    if (!name.trim()) return;
    onCreate(name.trim());
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <View style={styles.backdrop}>
          <Pressable style={styles.dismissArea} onPress={onClose} />

          <View
            className="rounded-t-3xl border-t shadow-2xl w-full"
            style={{
              backgroundColor: theme.backgroundElement,
              borderColor: theme.border,
              paddingBottom: Math.max(insets.bottom, 24),
            }}
          >
            {/* Top Notch Indicator */}
            <View className="items-center py-2.5">
              <View
                className="w-10 h-1 rounded-full"
                style={{ backgroundColor: theme.border }}
              />
            </View>

            {/* Header */}
            <View
              className="flex-row justify-between items-center px-5 pb-4 border-b"
              style={{ borderBottomColor: theme.border }}
            >
              <ThemedText type="sectionTitle" themeColor="text" className="font-bold text-lg">
                New Tag
              </ThemedText>
              <Pressable onPress={onClose} className="p-1 active:opacity-75">
                <MaterialDesignIcons name="close" size={22} color={theme.textSecondary} />
              </Pressable>
            </View>

            {/* Content */}
            <View className="p-5 gap-5">
              <TextInput
                label="Tag Name"
                placeholder="e.g. urgent, delegate, research..."
                value={name}
                onChangeText={setName}
                containerStyle={{ marginBottom: 0 }}
                leftIcon={
                  <MaterialDesignIcons name="pound" size={20} color={theme.textSecondary} />
                }
              />

              {/* Actions */}
              <View className="flex-row gap-3 mt-2">
                <Button
                  variant="secondary"
                  label="Cancel"
                  onPress={onClose}
                  className="flex-1 rounded-xl"
                />
                <Button
                  variant="primary"
                  label="Add Tag"
                  onPress={handleCreate}
                  disabled={!name.trim()}
                  className="flex-1 rounded-xl"
                  style={{ backgroundColor: theme.primary }}
                />
              </View>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    justifyContent: "flex-end",
  },
  dismissArea: {
    flex: 1,
  },
});
