import React, { useState } from "react";
import { View, Pressable, TextInput, ActivityIndicator } from "react-native";
import { ThemedText } from "../themed-text";
import { Card, CardContent } from "../ui/card";
import { useTheme } from "@/hooks/use-theme";
import { Subtask, useAddSubtask, useUpdateSubtask, useDeleteSubtask } from "@/api/tasks";
import MaterialDesignIcons from "@react-native-vector-icons/material-design-icons";

interface SubtasksListProps {
  taskId: string;
  subtasks: Subtask[];
}

export function SubtasksList({ taskId, subtasks }: SubtasksListProps) {
  const theme = useTheme();
  const [newTitle, setNewTitle] = useState("");

  // Mutations
  const addMutation = useAddSubtask();
  const updateMutation = useUpdateSubtask();
  const deleteMutation = useDeleteSubtask();

  const handleAdd = () => {
    if (!newTitle.trim()) return;
    addMutation.mutate({ taskId, title: newTitle.trim() });
    setNewTitle("");
  };

  const handleToggle = (subtaskId: string, currentCompleted: boolean) => {
    updateMutation.mutate({
      taskId,
      subtaskId,
      payload: { isCompleted: !currentCompleted },
    });
  };

  const handleDelete = (subtaskId: string) => {
    deleteMutation.mutate({ taskId, subtaskId });
  };

  return (
    <Card variant="default" className="mb-4 rounded-2xl">
      <CardContent className="p-4 gap-3">
        <ThemedText type="label" themeColor="textSecondary" className="text-xs tracking-wider">
          Subtasks
        </ThemedText>

        {/* List Subtasks */}
        {subtasks.length > 0 ? (
          <View>
            {subtasks.map((subtask, index) => {
              const isLast = index === subtasks.length - 1;
              return (
                <View
                  key={subtask.id}
                  className="flex-row items-center justify-between py-3 border-b"
                  style={{
                    borderBottomColor: theme.border,
                    borderBottomWidth: isLast ? 0 : 1,
                  }}
                >
                  <Pressable
                    onPress={() => {
                      const isUpdating = updateMutation.isPending && updateMutation.variables?.subtaskId === subtask.id;
                      if (!isUpdating) handleToggle(subtask.id, subtask.isCompleted);
                    }}
                    disabled={updateMutation.isPending && updateMutation.variables?.subtaskId === subtask.id}
                    className="flex-row items-center flex-1 active:opacity-75 mr-2"
                  >
                    {updateMutation.isPending && updateMutation.variables?.subtaskId === subtask.id ? (
                      <ActivityIndicator
                        size="small"
                        color={theme.primary}
                        style={{ marginRight: 10, width: 22, height: 22 }}
                      />
                    ) : (
                      <MaterialDesignIcons
                        name={subtask.isCompleted ? "checkbox-marked" : "checkbox-blank-outline"}
                        size={22}
                        color={subtask.isCompleted ? theme.primary : theme.textSecondary}
                        style={{ marginRight: 10 }}
                      />
                    )}
                    <ThemedText
                      type="default"
                      themeColor="text"
                      className={`text-sm shrink ${subtask.isCompleted ? "line-through text-gray-400 opacity-60" : ""
                        }`}
                      style={{ fontSize: 15 }}
                    >
                      {subtask.title}
                    </ThemedText>
                  </Pressable>

                  {/* Delete Subtask Button */}
                  {deleteMutation.isPending && deleteMutation.variables?.subtaskId === subtask.id ? (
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
            No subtasks added yet.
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
          {addMutation.isPending ? (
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
