import { Card, CardContent } from "../ui/card";
import { TextInput } from "../ui/text-input";
import { useTheme } from "@/hooks/use-theme";

interface TaskCoreDetailsProps {
  title: string;
  setTitle: (title: string) => void;
  description: string;
  setDescription: (desc: string) => void;
}

export function TaskCoreDetails({
  title,
  setTitle,
  description,
  setDescription,
}: TaskCoreDetailsProps) {

  return (
    <Card variant="default" className="mb-4 rounded-2xl">
      <CardContent className="p-4 gap-1">
        <TextInput
          label="Task Title"
          placeholder="What needs to be done?"
          value={title}
          onChangeText={setTitle}
          containerStyle={{ marginBottom: 12 }}
          inputStyle={{ fontSize: 16, fontWeight: "600" }}
        />

        <TextInput
          label="Description"
          placeholder="Add details, notes, or links (optional)..."
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={4}
          containerStyle={{ marginBottom: 20 }}
          inputStyle={{
            minHeight: 80,
            textAlignVertical: "top",
            paddingTop: 10,
            fontSize: 15,
          }}
        />
      </CardContent>
    </Card>
  );
}
