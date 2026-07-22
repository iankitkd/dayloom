export const copilotTools: any = [
  {
    functionDeclarations: [
      {
        name: "search_notes",
        description:
          "Search user notes in Second Brain semantically for matching topics, ideas, or meeting notes.",
        parameters: {
          type: "OBJECT",
          properties: {
            query: {
              type: "STRING",
              description: "Search term or concept to find in notes.",
            },
          },
          required: ["query"],
        },
      },
      {
        name: "get_tasks",
        description: "Fetch user tasks filtered by status or priority.",
        parameters: {
          type: "OBJECT",
          properties: {
            status: {
              type: "STRING",
              enum: ["TODO", "IN_PROGRESS", "DONE"],
              description: "Filter by task status",
            },
            priority: {
              type: "STRING",
              enum: ["LOW", "MEDIUM", "HIGH", "URGENT"],
              description: "Filter by priority",
            },
          },
        },
      },
      {
        name: "get_calendar_agenda",
        description:
          "Fetch user upcoming calendar agenda and scheduled events for a date range.",
        parameters: {
          type: "OBJECT",
          properties: {
            startDate: {
              type: "STRING",
              description: "Start date in YYYY-MM-DD format. Defaults to today if omitted.",
            },
            endDate: {
              type: "STRING",
              description: "End date in YYYY-MM-DD format. Defaults to today if omitted.",
            },
          },
        },
      },
      {
        name: "create_task",
        description: "Create a new task in user workspace.",
        parameters: {
          type: "OBJECT",
          properties: {
            title: { type: "STRING", description: "Task title" },
            description: { type: "STRING", description: "Task description" },
            priority: {
              type: "STRING",
              enum: ["LOW", "MEDIUM", "HIGH", "URGENT"],
            },
            dueDate: {
              type: "STRING",
              description: "Due date in YYYY-MM-DD format",
            },
          },
          required: ["title"],
        },
      },
      {
        name: "create_note",
        description: "Create a new note in user Second Brain.",
        parameters: {
          type: "OBJECT",
          properties: {
            title: { type: "STRING", description: "Note title" },
            content: { type: "STRING", description: "Note body content" },
          },
          required: ["title", "content"],
        },
      },
    ],
  },
];
