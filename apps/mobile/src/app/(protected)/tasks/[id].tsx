import React, { useState, useEffect, useRef } from "react";
import { ScrollView, ActivityIndicator, Alert, View, KeyboardAvoidingView, Platform } from "react-native";
import { useLocalSearchParams, useRouter, useNavigation } from "expo-router";
import { ThemedView } from "@/components/themed-view";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  useTask,
  useCreateTask,
  useUpdateTask,
  useDeleteTask,
  useCategories,
  useCreateCategory,
  useTags,
  useCreateTag,
  TaskPriority,
  RecurrencePattern,
  TaskStatus,
  DueDateShortcut,
} from "@/api/tasks";

import { useAiPrioritizeTask } from "@/api/ai";

import { useTheme } from "@/hooks/use-theme";
import { AppHeader } from "@/components/app-header";
import { Button } from "@/components/ui/button";
import MaterialDesignIcons from "@react-native-vector-icons/material-design-icons";

// Sub-components
import { SubtasksList, DraftSubtask } from "@/components/tasks/subtasks-list";
import { TaskCoreDetails } from "@/components/tasks/task-core-details";
import { TaskStatusPrioritySelector } from "@/components/tasks/task-status-priority-selector";
import { TaskScheduleSelector } from "@/components/tasks/task-schedule-selector";
import { TaskCategorizationSelector } from "@/components/tasks/task-categorization-selector";

// Modals
import { CreateCategoryModal } from "@/components/tasks/create-category-modal";
import { CreateTagModal } from "@/components/tasks/create-tag-modal";

export default function TaskDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const isNew = id === "new";
  const router = useRouter();
  const theme = useTheme();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  // Load Queries
  const { data: task, isLoading: taskLoading } = useTask(id);
  const { data: categories = [], refetch: refetchCategories } = useCategories();
  const { data: tags = [], refetch: refetchTags } = useTags();

  // Mutations
  const createTaskMutation = useCreateTask();
  const updateTaskMutation = useUpdateTask();
  const deleteTaskMutation = useDeleteTask();
  const createCategoryMutation = useCreateCategory();
  const createTagMutation = useCreateTag();
  const aiPrioritizeMutation = useAiPrioritizeTask();

  // Ref tracker for single-time form state initialization per taskId
  const initializedTaskIdRef = useRef<string | null>(null);

  // Local Form States
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<TaskStatus>("TODO");
  const [priority, setPriority] = useState<TaskPriority>("MEDIUM");
  const [dueDate, setDueDate] = useState(""); // YYYY-MM-DD
  const [categoryId, setCategoryId] = useState<string>("");
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);
  const [recurrencePattern, setRecurrencePattern] = useState<RecurrencePattern>("NONE");
  const [recurrenceEnd, setRecurrenceEnd] = useState(""); // YYYY-MM-DD
  const [draftSubtasks, setDraftSubtasks] = useState<DraftSubtask[]>([]);
  const [aiReason, setAiReason] = useState("");

  // Modal open states
  const [showCreateCategoryModal, setShowCreateCategoryModal] = useState(false);
  const [showCreateTagModal, setShowCreateTagModal] = useState(false);

  const loading = taskLoading || deleteTaskMutation.isPending;
  const saving = createTaskMutation.isPending || updateTaskMutation.isPending;

  // Load task details ONCE per task ID, preventing background refetches from wiping local draft edits
  useEffect(() => {
    if (task && !isNew && initializedTaskIdRef.current !== task.id) {
      setTitle(task.title);
      setDescription(task.description || "");
      setStatus(task.status);
      setPriority(task.priority);
      setDueDate(task.dueDate ? task.dueDate.split("T")[0] : "");
      setCategoryId(task.categoryId || "");
      setSelectedTagIds(task.tags.map((t) => t.id));
      setRecurrencePattern(task.recurrencePattern);
      setRecurrenceEnd(task.recurrenceEnd ? task.recurrenceEnd.split("T")[0] : "");
      setAiReason(task.aiPrioritizationReason || "");

      initializedTaskIdRef.current = task.id;
    }
  }, [task, isNew]);

  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      router.replace("/tasks" as any);
    }
  };

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert("Validation Error", "Task Title is required.");
      return;
    }

    // Validate dates if set
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (dueDate && !dateRegex.test(dueDate)) {
      Alert.alert("Validation Error", "Due Date must be in YYYY-MM-DD format.");
      return;
    }
    if (recurrenceEnd && !dateRegex.test(recurrenceEnd)) {
      Alert.alert("Validation Error", "Recurrence End Date must be in YYYY-MM-DD format.");
      return;
    }

    try {
      const payload: any = {
        title: title.trim(),
        description: description.trim() || undefined,
        status,
        priority,
        dueDate: dueDate ? new Date(dueDate).toISOString() : undefined,
        categoryId: categoryId || undefined,
        tagIds: selectedTagIds,
        recurrencePattern,
        recurrenceEnd: recurrenceEnd ? new Date(recurrenceEnd).toISOString() : undefined,
        aiPrioritizationReason: aiReason || undefined,
        ...(isNew && draftSubtasks.length > 0
          ? { subtasks: draftSubtasks.map((s) => ({ title: s.title })) }
          : {}),
      };

      if (isNew) {
        await createTaskMutation.mutateAsync(payload);
      } else {
        await updateTaskMutation.mutateAsync({
          id,
          payload: {
            ...payload,
            dueDate: dueDate ? new Date(dueDate).toISOString() : null,
            categoryId: categoryId || null,
            recurrenceEnd: recurrenceEnd ? new Date(recurrenceEnd).toISOString() : null,
            aiPrioritizationReason: aiReason || null,
          },
        });
      }
      handleBack();
    } catch (err: any) {
      console.error("Save task error:", err);
      Alert.alert("Error", err.response?.data?.message || "Could not save the task.");
    }
  };

  const handleDelete = () => {
    Alert.alert(
      "Delete Task",
      "Are you sure you want to delete this task permanently?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteTaskMutation.mutateAsync(id);
              handleBack();
            } catch (err) {
              console.error("Delete task error:", err);
              Alert.alert("Error", "Could not delete task.");
            }
          },
        },
      ]
    );
  };

  // Category and Tag creation handlers
  const handleCreateCategory = async (name: string, color: string) => {
    try {
      const newCat = await createCategoryMutation.mutateAsync({
        name,
        color,
      });
      setCategoryId(newCat.id);
      setShowCreateCategoryModal(false);
      refetchCategories();
    } catch (err: any) {
      Alert.alert("Error", err.response?.data?.message || "Could not create category.");
    }
  };

  const handleCreateTag = async (name: string) => {
    try {
      const newTag = await createTagMutation.mutateAsync({
        name,
      });
      setSelectedTagIds((prev) => [...prev, newTag.id]);
      setShowCreateTagModal(false);
      refetchTags();
    } catch (err: any) {
      Alert.alert("Error", err.response?.data?.message || "Could not create tag.");
    }
  };

  const toggleTag = (tagId: string) => {
    setSelectedTagIds((prev) =>
      prev.includes(tagId) ? prev.filter((id) => id !== tagId) : [...prev, tagId]
    );
  };

  // Due Date shortcuts helper
  const setDueDateShortcut = (shortcut: DueDateShortcut) => {
    const d = new Date();
    if (shortcut === "tomorrow") {
      d.setDate(d.getDate() + 1);
    } else if (shortcut === "nextWeek") {
      d.setDate(d.getDate() + 7);
    }
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const date = String(d.getDate()).padStart(2, "0");
    setDueDate(`${year}-${month}-${date}`);
  };

  // AI Prioritization handler
  const handleAiPrioritize = async () => {
    if (!title.trim() && !description.trim()) {
      Alert.alert(
        "AI Prioritization",
        "A task Title or Description is required to run AI Auto-Prioritization."
      );
      return;
    }

    try {
      const result = await aiPrioritizeMutation.mutateAsync({
        title: title.trim(),
        description: description.trim() || undefined,
      });

      setPriority(result.priority);
      setAiReason(result.reason);
      Alert.alert("AI Prioritized", `AI suggested priority: ${result.priority}`);
    } catch (err) {
      console.error("AI Prioritize error:", err);
      Alert.alert("Error", "Failed to get AI recommendation.");
    }
  };

  if (loading) {
    return (
      <ThemedView className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" color={theme.primary} />
      </ThemedView>
    );
  }

  return (
    <ThemedView className="flex-1">
      {/* Detail Header */}
      <AppHeader
        title={isNew ? "New Task" : "Edit Task"}
        titleAllign="center"
        titleType="smallBold"
        showBack={true}
        right={
          <View className="flex-row items-center">
            {!isNew && (
              <Button
                variant="secondary"
                size="sm"
                className="mr-3"
                leftIcon={<MaterialDesignIcons name="delete-outline" size={20} color="#EF4444" />}
                onPress={handleDelete}
              />
            )}
            <Button
              variant="secondary"
              size="sm"
              leftIcon={
                saving ? (
                  <ActivityIndicator size="small" color={theme.primary} />
                ) : (
                  <MaterialDesignIcons name="check" size={22} color={theme.primary} />
                )
              }
              onPress={handleSave}
              disabled={saving}
            />
          </View>
        }
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === "ios" ? 88 : 0}
      >
        <ScrollView
          className="flex-1 px-4 pt-4"
          contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}
          keyboardShouldPersistTaps="handled"
        >

          {/* Task Core Title and Description */}
          <TaskCoreDetails
            title={title}
            setTitle={setTitle}
            description={description}
            setDescription={setDescription}
          />

          {/* Status and Priority selectors with AI Prioritize button */}
          <TaskStatusPrioritySelector
            isNew={isNew}
            status={status}
            setStatus={setStatus}
            priority={priority}
            setPriority={setPriority}
            onAiPrioritize={handleAiPrioritize}
            isAiPending={aiPrioritizeMutation.isPending}
            aiReason={aiReason}
            hasTitleOrContent={title.trim().length > 0 || description.trim().length > 0}
          />

          {/* Due Date & Shortcuts & Recurrence */}
          <TaskScheduleSelector
            dueDate={dueDate}
            setDueDate={setDueDate}
            setDueDateShortcut={setDueDateShortcut}
            recurrencePattern={recurrencePattern}
            setRecurrencePattern={setRecurrencePattern}
            recurrenceEnd={recurrenceEnd}
            setRecurrenceEnd={setRecurrenceEnd}
          />

          {/* Subtask checklist with AI Breakdown */}
          <SubtasksList
            isNew={isNew}
            taskId={id}
            taskTitle={title}
            taskDescription={description}
            subtasks={isNew ? draftSubtasks : (task?.subtasks || [])}
            onDraftSubtasksChange={setDraftSubtasks}
          />

          {/* Categories & Tags Selector */}
          <TaskCategorizationSelector
            categoryId={categoryId}
            setCategoryId={setCategoryId}
            categories={categories}
            onOpenAddCategory={() => setShowCreateCategoryModal(true)}
            tags={tags}
            selectedTagIds={selectedTagIds}
            toggleTag={toggleTag}
            onOpenAddTag={() => setShowCreateTagModal(true)}
          />
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Category Creation Modal */}
      <CreateCategoryModal
        visible={showCreateCategoryModal}
        onClose={() => setShowCreateCategoryModal(false)}
        onCreate={handleCreateCategory}
      />

      {/* Tag Creation Modal */}
      <CreateTagModal
        visible={showCreateTagModal}
        onClose={() => setShowCreateTagModal(false)}
        onCreate={handleCreateTag}
      />
    </ThemedView>
  );
}
