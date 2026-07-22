import React from "react";
import { View, TextStyle, StyleProp } from "react-native";
import { ThemedText } from "@/components/themed-text";
import { useTheme } from "@/hooks/use-theme";

interface MarkdownTextProps {
  content: string;
  themeColor?: "text" | "textSecondary" | "primary" | "background";
  style?: StyleProp<TextStyle>;
  className?: string;
}

/**
 * Parses inline markdown tokens like **bold**, *italic*, and `code`.
 */
function renderInlineMarkdown(
  text: string,
  baseThemeColor?: "text" | "textSecondary" | "primary" | "background",
  baseStyle?: StyleProp<TextStyle>
) {
  // Regex to match **bold**, *italic*, `code`
  const regex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  const parts = text.split(regex);

  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      const innerText = part.slice(2, -2);
      return (
        <ThemedText
          key={index}
          type="default"
          themeColor={baseThemeColor || "text"}
          className="font-bold"
          style={{ ...baseStyle, fontWeight: 700 }}
        >
          {innerText}
        </ThemedText>
      );
    }

    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      const innerText = part.slice(1, -1);
      return (
        <ThemedText
          key={index}
          type="default"
          themeColor={baseThemeColor || "text"}
          className="italic"
          style={baseStyle}
        >
          {innerText}
        </ThemedText>
      );
    }

    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      const innerText = part.slice(1, -1);
      return (
        <ThemedText
          key={index}
          type="small"
          themeColor="primary"
          className="font-mono bg-opacity-10 rounded px-1"
          style={baseStyle}
        >
          {innerText}
        </ThemedText>
      );
    }

    return (
      <ThemedText
        key={index}
        type="default"
        themeColor={baseThemeColor || "text"}
        style={baseStyle}
      >
        {part}
      </ThemedText>
    );
  });
}

/**
 * Renders Markdown formatted text cleanly for AI responses.
 */
export function MarkdownText({
  content,
  themeColor = "text",
  style,
  className = "",
}: MarkdownTextProps) {
  const theme = useTheme();

  if (!content) return null;

  const lines = content.split("\n");

  return (
    <View className={`flex-col ${className}`}>
      {lines.map((line, lineIndex) => {
        const trimmed = line.trim();

        if (!trimmed) {
          // Empty line spacing
          return <View key={lineIndex} className="h-2" />;
        }

        // Headers: # Header 1, ## Header 2, ### Header 3
        if (trimmed.startsWith("#")) {
          const headerLevel = (trimmed.match(/^#+/) || ["#"])[0].length;
          const headerText = trimmed.replace(/^#+\s*/, "");
          const fontSize = headerLevel === 1 ? 18 : headerLevel === 2 ? 16 : 15;

          return (
            <View key={lineIndex} className="mt-2 mb-1">
              <ThemedText
                type="sectionTitle"
                themeColor={themeColor}
                style={[{ fontSize, fontWeight: "bold" }, style]}
              >
                {renderInlineMarkdown(headerText, themeColor, style)}
              </ThemedText>
            </View>
          );
        }

        // Bullet points: * Item, - Item, • Item
        if (trimmed.startsWith("* ") || trimmed.startsWith("- ") || trimmed.startsWith("• ")) {
          const bulletText = trimmed.replace(/^(\*|-|•)\s*/, "");

          return (
            <View key={lineIndex} className="flex-row items-start my-0.5 pl-0.5">
              <ThemedText
                type="default"
                themeColor={themeColor}
                className="mr-1.5 font-bold"
                style={style}
              >
                •
              </ThemedText>
              <View className="flex-1">
                <ThemedText type="default" themeColor={themeColor} style={style} className="leading-5">
                  {renderInlineMarkdown(bulletText, themeColor, style)}
                </ThemedText>
              </View>
            </View>
          );
        }

        // Standard Paragraph
        return (
          <View key={lineIndex} className="my-0.5">
            <ThemedText type="default" themeColor={themeColor} style={style} className="leading-5">
              {renderInlineMarkdown(trimmed, themeColor, style)}
            </ThemedText>
          </View>
        );
      })}
    </View>
  );
}
