import React, { useRef, useEffect } from "react";
import { TextInput, Pressable, Platform } from "react-native";
import { ThemedView } from "../themed-view";
import { ThemedText } from "../themed-text";
import { useTheme } from "@/hooks/use-theme";
import MaterialDesignIcons from "@react-native-vector-icons/material-design-icons";

export interface Block {
  id: string;
  type: 'paragraph' | 'heading' | 'checklist' | 'quote' | 'code' | 'divider' | 'bullet_list' | 'numbered_list';
  content: string;
  checked?: boolean;
}

interface BlockRendererProps {
  block: Block;
  index: number;
  isFocused: boolean;
  onFocus: () => void;
  onChangeContent: (text: string) => void;
  onToggleChecklist?: () => void;
  onDelete?: () => void;
  getNumberedIndex: (index: number) => number;
  focusTrigger?: number;
}

export function BlockRenderer({
  block,
  index,
  isFocused,
  onFocus,
  onChangeContent,
  onToggleChecklist,
  onDelete,
  getNumberedIndex,
  focusTrigger,
}: BlockRendererProps) {
  const theme = useTheme();

  const inputRef = useRef<TextInput>(null);
  const lastFocusTrigger = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (isFocused && focusTrigger !== undefined && focusTrigger !== lastFocusTrigger.current) {
      lastFocusTrigger.current = focusTrigger;
      inputRef.current?.focus();
    }
  }, [isFocused, focusTrigger]);

  let textStyle: any = {
    color: theme.text,
    fontSize: 16,
    lineHeight: 22,
    flex: 1,
    paddingVertical: 4,
  };

  if (block.type === 'heading') {
    textStyle = {
      ...textStyle,
      fontSize: 22,
      fontWeight: 'bold',
      lineHeight: 28,
    };
  } else if (block.type === 'code') {
    textStyle = {
      ...textStyle,
      fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
      fontSize: 14,
      lineHeight: 18,
    };
  }

  if (block.type === 'checklist' && block.checked) {
    textStyle = {
      ...textStyle,
      textDecorationLine: 'line-through',
      color: theme.textSecondary,
    };
  }

  const renderInput = () => (
    <TextInput
      ref={inputRef}
      style={textStyle}
      value={block.content}
      onChangeText={onChangeContent}
      placeholder={block.type === 'heading' ? 'Heading...' : 'Type text...'}
      placeholderTextColor={theme.textSecondary}
      multiline
      onFocus={onFocus}
      scrollEnabled={false}
    />
  );

  if (block.type === 'divider') {
    return (
      <Pressable
        onPress={onFocus}
        className="py-4 my-2 flex-row items-center w-full"
      >
        <ThemedView
          className="flex-1 h-px"
          style={{ backgroundColor: isFocused ? theme.primary : theme.border }}
        />
        {isFocused && onDelete && (
          <MaterialDesignIcons
            name={"close-circle"}
            size={18}
            color="#EF4444"
            className="ml-2"
            onPress={onDelete}
          />
        )}
      </Pressable>
    );
  }

  let containerClassName = "flex-row mb-3";
  let containerStyle: any = {};

  if (block.type === 'paragraph' || block.type === 'heading' || block.type === 'bullet_list' || block.type === 'numbered_list') {
    containerClassName += " items-center";
  } else {
    containerClassName += " items-start";
  }

  if (block.type === 'bullet_list' || block.type === 'numbered_list') {
    containerClassName += " pl-1";
  }

  if (block.type === 'quote') {
    containerClassName += " border-l-4 pl-3";
    containerStyle.borderLeftColor = theme.primary;
  }

  if (block.type === 'code') {
    containerClassName = "rounded-lg p-3 mb-3 border w-full";
    containerStyle.backgroundColor = theme.backgroundElement;
    containerStyle.borderColor = theme.border;
  }

  const numIndex = block.type === 'numbered_list' ? getNumberedIndex(index) : 0;

  return (
    <ThemedView className={containerClassName} style={containerStyle}>
      {block.type === 'checklist' && (
        <Pressable onPress={onToggleChecklist} className="pt-1 mr-2">
          <MaterialDesignIcons
            name={block.checked ? "checkbox-marked" : "square-outline"}
            size={20}
            color={block.checked ? theme.primary : theme.textSecondary}
          />
        </Pressable>
      )}
      {block.type === 'bullet_list' && (
        <ThemedText type="default" themeColor="primary" className="mr-2.5 text-base font-bold">•</ThemedText>
      )}
      {block.type === 'numbered_list' && (
        <ThemedText type="default" themeColor="primary" className="mr-2 text-base font-bold">
          {numIndex}.
        </ThemedText>
      )}
      {renderInput()}
    </ThemedView>
  );
}
