import React, { useState } from "react";
import { View, Pressable, TextInput, ActivityIndicator, Alert } from "react-native";
import { ThemedText } from "../themed-text";
import { Card, CardContent } from "../ui/card";
import { useTheme } from "@/hooks/use-theme";
import { Subtask, useAddSubtask, useUpdateSubtask, useDeleteSubtask } from "@/api/tasks";
import { useDecomposeTask } from "@/api/ai";
import MaterialDesignIcons from "@react-native-vector-icons/material-design-icons";
import { useQueryClient } from "@tanstack/react-query";

export interface DraftSubtask {
  id: string;
  title: string;
  isCompleted?: boolean;
}

interface SubtasksListProps {
  taskId?: string;
  isNew?: boolean;
  taskTitle?: string;
  taskDescription?: string;
  subtasks: DraftSubtask[] | Subtask[];
  onDraftSubtasksChange?: (subtasks: DraftSubtask[]) => void;
}

export function SubtasksList({
  taskId,
  isNew = false,
  taskTitle = "",
  taskDescription = "",
  subtasks,
  onDraftSubtasksChange,
}: SubtasksListProps) {
  const theme = useTheme();
  const [newTitle, setNewTitle] = useState("");
  const [editingSubtaskId, setEditingSubtaskId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const queryClient = useQueryClient();

  // Mutations for existing tasks
  const addMutation = useAddSubtask();
  const updateMutation = useUpdateSubtask();
  const deleteMutation = useDeleteSubtask();
  const decomposeMutation = useDecomposeTask();

  const handleAdd = () => {
    if (!newTitle.trim()) return;
    const titleToAdd = newTitle.trim();

    if (isNew) {
      const newDraftItem: DraftSubtask = {
        id: `draft-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        title: titleToAdd,
        isCompleted: false,
      };
      onDraftSubtasksChange?.([...(subtasks as DraftSubtask[]), newDraftItem]);
    } else if (taskId) {
      addMutation.mutate({ taskId, title: titleToAdd });
    }
    setNewTitle("");
  };

  const handleToggle = (subtaskId: string, currentCompleted: boolean = false) => {
    if (isNew) {
      const updated = (subtasks as DraftSubtask[]).map((s) =>
        s.id === subtaskId ? { ...s, isCompleted: !currentCompleted } : s
      );
      onDraftSubtasksChange?.(updated);
    } else if (taskId) {
      updateMutation.mutate({
        taskId,
        subtaskId,
        payload: { isCompleted: !currentCompleted },
      });
    }
  };

  const startEditing = (subtaskId: string, currentTitle: string) => {
    setEditingSubtaskId(subtaskId);
    setEditingTitle(currentTitle);
  };

  const handleSaveEdit = (subtaskId: string) => {
    if (!editingTitle.trim()) {
      setEditingSubtaskId(null);
      return;
    }

    const titleToUpdate = editingTitle.trim();

    if (isNew) {
      const updated = (subtasks as DraftSubtask[]).map((s) =>
        s.id === subtaskId ? { ...s, title: titleToUpdate } : s
      );
      onDraftSubtasksChange?.(updated);
    } else if (taskId) {
      updateMutation.mutate({
        taskId,
        subtaskId,
        payload: { title: titleToUpdate },
      });
    }
    setEditingSubtaskId(null);
  };

  const handleDelete = (subtaskId: string) => {
    if (isNew) {
      const filtered = (subtasks as DraftSubtask[]).filter((s) => s.id !== subtaskId);
      onDraftSubtasksChange?.(filtered);
    } else if (taskId) {
      deleteMutation.mutate({ taskId, subtaskId });
    }
  };

  const handleAiDecompose = async () => {
    if (!taskTitle.trim()) {
      Alert.alert(
        "AI Breakdown",
        "Please enter a Task Title first so AI can break it down into actionable subtasks."
      );
      return;
    }

    try {
      const generated = await decomposeMutation.mutateAsync({
        title: taskTitle.trim(),
        description: taskDescription.trim() || undefined,
      });

      if (!generated || generated.length === 0) {
        Alert.alert("AI Breakdown", "Could not generate subtasks. Please try again.");
        return;
      }

      if (isNew) {
        const newDraftItems: DraftSubtask[] = generated.map((g, idx) => ({
          id: `ai-draft-${Date.now()}-${idx}`,
          title: g.title,
          isCompleted: false,
        }));
        onDraftSubtasksChange?.([...(subtasks as DraftSubtask[]), ...newDraftItems]);
      } else if (taskId) {
        // Bulk add subtasks for existing task
        await Promise.all(
          generated.map((g) => addMutation.mutateAsync({ taskId, title: g.title }))
        );
        queryClient.invalidateQueries({ queryKey: ["tasks", taskId] });
      }
    } catch (err: any) {
      console.error("AI Decompose error:", err);
      if (err?.response?.status !== 429) {
        Alert.alert("Error", "Failed to generate AI subtasks breakdown.");
      }
    }
  };

  return (
    <Card variant="default" className="mb-4 rounded-2xl">
      <CardContent className="p-4 gap-3">
        {/* Header with Title and AI Breakdown Button */}
        <View className="flex-row items-center justify-between">
          <ThemedText type="label" themeColor="textSecondary" className="text-xs tracking-wider">
            Subtasks ({subtasks.length})
          </ThemedText>

          <Pressable
            onPress={handleAiDecompose}
            disabled={decomposeMutation.isPending || !taskTitle.trim()}
            className="flex-row items-center px-2.5 py-1 rounded-xl border active:opacity-70"
            style={{
              borderColor: theme.primary,
              backgroundColor: theme.primarySoft,
              opacity: taskTitle.trim() ? 1 : 0.5,
            }}
          >
            {decomposeMutation.isPending ? (
              <ActivityIndicator size="small" color={theme.primary} style={{ marginRight: 4 }} />
            ) : (
              <MaterialDesignIcons name="star-four-points" size={14} color={theme.primary} style={{ marginRight: 4 }} />
            )}
            <ThemedText type="smallBold" themeColor="primary" className="text-xs">
              AI Breakdown
            </ThemedText>
          </Pressable>
        </View>

        {/* List Subtasks */}
        {subtasks.length > 0 ? (
          <View>
            {subtasks.map((subtask, index) => {
              const isLast = index === subtasks.length - 1;
              const isCompleted = !!subtask.isCompleted;
              const isUpdating = updateMutation.isPending && updateMutation.variables?.subtaskId === subtask.id

              return (
                <View
                  key={subtask.id}
                  className="flex-row items-center justify-between py-2.5 border-b"
                  style={{
                    borderBottomColor: theme.border,
                    borderBottomWidth: isLast ? 0 : 1,
                  }}
                >
                  {/* Left Checkbox Icon: Toggles Completion */}
                  <Pressable
                    onPress={() => {
                      if (!isUpdating) handleToggle(subtask.id, isCompleted);
                    }}
                    disabled={!isNew && isUpdating}
                    className="p-1 active:opacity-75"
                  >
                    {!isNew && isUpdating ? (
                      <ActivityIndicator
                        size="small"
                        color={theme.primary}
                        style={{ marginRight: 8, width: 22, height: 22 }}
                      />
                    ) : (
                      <MaterialDesignIcons
                        name={isCompleted ? "checkbox-marked" : "checkbox-blank-outline"}
                        size={22}
                        color={isCompleted ? theme.primary : theme.textSecondary}
                        style={{ marginRight: 8 }}
                      />
                    )}
                  </Pressable>

                  {/* Subtask Title: Editable on click */}
                  {editingSubtaskId === subtask.id ? (
                    <TextInput
                      value={editingTitle}
                      onChangeText={setEditingTitle}
                      onBlur={() => handleSaveEdit(subtask.id)}
                      onSubmitEditing={() => handleSaveEdit(subtask.id)}
                      autoFocus
                      className="flex-1 text-sm py-1 px-2 border rounded-lg mr-2"
                      style={{
                        color: theme.text,
                        borderColor: theme.primary,
                        backgroundColor: theme.background,
                        fontSize: 14,
                      }}
                    />
                  ) : (
                    <Pressable
                      onPress={() => startEditing(subtask.id, subtask.title)}
                      className="flex-1 py-1 mr-2 active:opacity-70 justify-center"
                    >
                      <ThemedText
                        type="default"
                        themeColor="text"
                        className={`text-sm ${isCompleted ? "line-through text-gray-400 opacity-60" : ""}`}
                        style={{ fontSize: 15 }}
                      >
                        {subtask.title}
                      </ThemedText>
                    </Pressable>
                  )}

                  {/* Delete Subtask Button */}
                  {!isNew &&
                    deleteMutation.isPending &&
                    deleteMutation.variables?.subtaskId === subtask.id ? (
                    <ActivityIndicator
                      size="small"
                      color="#EF4444"
                      style={{ width: 20, height: 20, padding: 1 }}
                    />
                  ) : (
                    <Pressable
                      onPress={() => handleDelete(subtask.id)}
                      className="p-1 active:opacity-70"
                    >
                      <MaterialDesignIcons name="close-circle-outline" size={18} color="#EF4444" />
                    </Pressable>
                  )}
                </View>
              );
            })}
          </View>
        ) : (
          <ThemedText type="small" themeColor="textSecondary" className="italic text-xs py-1">
            No subtasks added yet. Tap "AI Breakdown" to generate actionable steps.
          </ThemedText>
        )}

        {/* Add New Subtask Input */}
        <View
          className="flex-row items-center border rounded-xl px-3 py-1.5 mt-1"
          style={{
            backgroundColor: theme.background,
            borderColor: theme.border,
            height: 46,
          }}
        >
          <TextInput
            placeholder="Add a subtask..."
            placeholderTextColor={theme.textSecondary}
            value={newTitle}
            onChangeText={setNewTitle}
            onSubmitEditing={handleAdd}
            className="flex-1 text-sm"
            style={{ color: theme.text, fontSize: 14, padding: 0 }}
          />
          {!isNew && addMutation.isPending ? (
            <ActivityIndicator size="small" color={theme.primary} />
          ) : (
            <Pressable
              onPress={handleAdd}
              disabled={!newTitle.trim()}
              className="p-1 active:opacity-75"
            >
              <MaterialDesignIcons
                name="plus-circle"
                size={22}
                color={newTitle.trim() ? theme.primary : theme.textSecondary}
              />
            </Pressable>
          )}
        </View>
      </CardContent>
    </Card>
  );
}
