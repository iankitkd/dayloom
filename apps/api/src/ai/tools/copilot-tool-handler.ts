import { Injectable, Logger, Inject, forwardRef } from "@nestjs/common";
import { NotesService } from "@/notes/notes.service";
import { TasksService } from "@/tasks/tasks.service";
import { CalendarService } from "@/calendar/calendar.service";
import { TaskPriority, TaskStatus } from "@repo/db";

export interface ToolExecutionResult {
  output: any;
  sources?: Array<{ id: string; title: string; similarity: number }>;
}

@Injectable()
export class CopilotToolHandler {
  private readonly logger = new Logger(CopilotToolHandler.name);

  constructor(
    @Inject(forwardRef(() => NotesService))
    private readonly notesService: NotesService,
    @Inject(forwardRef(() => TasksService))
    private readonly tasksService: TasksService,
    private readonly calendarService: CalendarService
  ) {}

  /**
   * Dispatches function call from Gemini to the corresponding backend service.
   */
  async executeTool(
    userId: string,
    name: string,
    args: Record<string, any>
  ): Promise<ToolExecutionResult> {
    this.logger.log(`Executing tool "${name}" for user ${userId} with args: ${JSON.stringify(args)}`);

    try {
      switch (name) {
        case "search_notes": {
          const matchedNotes = await this.notesService.searchSemantic(
            userId,
            args.query || "",
            4
          );
          const sources = matchedNotes.map((n) => ({
            id: n.id,
            title: n.title,
            similarity: Math.round((n.similarity || 0) * 100) / 100,
          }));

          const noteSummaries = matchedNotes.map((n) => ({
            id: n.id,
            title: n.title,
            summary: n.summary || "Matches prompt",
          }));

          return { output: noteSummaries, sources };
        }

        case "get_tasks": {
          const tasks = await this.tasksService.findAll(userId, {
            status: args.status,
            priority: args.priority,
          });

          const taskSummaries = tasks.slice(0, 10).map((t) => ({
            id: t.id,
            title: t.title,
            status: t.status,
            priority: t.priority,
            dueDate: t.dueDate ? t.dueDate.toISOString().split("T")[0] : null,
          }));

          return { output: taskSummaries };
        }

        case "get_calendar_agenda": {
          const todayStr = new Date().toISOString().split("T")[0];
          const startDate = args.startDate || todayStr;
          const endDate = args.endDate || args.startDate || todayStr;
          const agenda = await this.calendarService.getAgenda(userId, startDate, endDate);
          return { output: agenda };
        }

        case "create_task": {
          const newTask = await this.tasksService.create(userId, {
            title: args.title,
            description: args.description,
            priority: args.priority as TaskPriority,
            dueDate: args.dueDate ? new Date(args.dueDate).toISOString() : undefined,
            status: TaskStatus.TODO,
          });

          return {
            output: {
              success: true,
              message: `Task "${newTask.title}" created successfully.`,
              taskId: newTask.id,
            },
          };
        }

        case "create_note": {
          const newNote = await this.notesService.create(userId, {
            title: args.title,
            content: args.content,
          });

          return {
            output: {
              success: true,
              message: `Note "${newNote.title}" created successfully.`,
              noteId: newNote.id,
            },
          };
        }

        default:
          return { output: `Tool "${name}" is not supported.` };
      }
    } catch (error: any) {
      this.logger.error(`Error executing tool "${name}":`, error);
      return { output: `Failed to execute action: ${error.message || "Unknown error"}` };
    }
  }
}
