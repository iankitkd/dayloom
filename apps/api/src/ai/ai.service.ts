import { Injectable, Logger, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenAI } from '@google/genai';
import { PrismaService } from '@/prisma/prisma.service';
import { CalendarService } from '@/calendar/calendar.service';

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private readonly ai: GoogleGenAI;

  constructor(
    private configService: ConfigService,
    private prisma: PrismaService,
    private calendarService: CalendarService,
  ) {
    const apiKey = this.configService.get<string>('GEMINI_API_KEY') || '';
    if (!apiKey) {
      this.logger.warn('GEMINI_API_KEY is not configured in .env. AI features will fail.');
    }
    this.ai = new GoogleGenAI({ apiKey });
  }

  // Generates a 768-dimensional vector embedding for semantic search.
  async generateEmbedding(text: string): Promise<number[]> {
    try {
      const response = await this.ai.models.embedContent({
        model: 'gemini-embedding-2',
        contents: text,
        config: {
          outputDimensionality: 768,
        },
      });

      const embeddingValues = response.embeddings?.[0]?.values;
      if (!embeddingValues || !Array.isArray(embeddingValues)) {
        throw new Error('Invalid embedding response format from Google GenAI SDK');
      }

      return embeddingValues;
    } catch (error) {
      this.logger.error('Failed to generate embedding', error);
      throw new HttpException('Failed to generate embedding', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  // Generates a brief summary of note content.
  async generateSummary(content: string): Promise<string> {
    const prompt = `Write a short, concise, bulleted summary (maximum 2-3 sentences) of the following note content. Summarize the key takeaways directly without prefixing with "Here is a summary" or similar:\n\n${content}`;

    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-3.1-flash-lite',
        contents: prompt,
      });

      return response.text ? response.text.trim() : 'Empty summary generated.';
    } catch (error) {
      this.logger.error('Failed to generate summary', error);
      return 'Error generating AI summary.';
    }
  }

  // Answers a user query using the retrieved notes as context (RAG).
  async answerWithContext(
    query: string,
    contextNotes: Array<{ title: string; content: string; createdAt: Date }>,
  ): Promise<string> {
    const contextStr = contextNotes
      .map((n, idx) => `[Note #${idx + 1}] Title: "${n.title}"\nCreated: ${n.createdAt.toISOString()}\nContent:\n${n.content}`)
      .join('\n\n---\n\n');

    const prompt = `You are the AI Assistant for "Dayloom", a personal life operating system.
You are helping the user with their notes and Second Brain.

Here are the relevant notes retrieved from the user's database:
${contextStr || 'No relevant notes found.'}

Based on the retrieved notes above, answer the user's question. If the information isn't in the notes, explain that you couldn't find it in their Second Brain, but offer general assistance. Keep your response conversational, concise, and helpful.

User Question: ${query}`;

    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-3.1-flash-lite',
        contents: prompt,
      });

      return response.text ? response.text.trim() : 'Empty response generated.';
    } catch (error) {
      this.logger.error('Failed to generate answer with context', error);
      return 'Error answering with context.';
    }
  }

  // Analyzes task details and active tasks to suggest a priority
  async suggestTaskPriority(
    task: any,
    activeTasksContext: string,
  ): Promise<{ priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'; reason: string }> {
    const prompt = `You are a productivity AI assistant for the Dayloom app. Your goal is to analyze a task and recommend its priority level (LOW, MEDIUM, HIGH, or URGENT) and provide a concise, one-sentence reasoning.

Here is the task to analyze:
- Title: "${task.title}"
- Description: "${task.description || 'No description provided'}"
- Due Date: ${task.dueDate ? new Date(task.dueDate).toISOString() : 'No due date set'}
- Category: ${task.category ? task.category.name : 'Uncategorized'}
- Subtasks: ${task.subtasks && task.subtasks.length > 0
        ? task.subtasks.map((s: any) => `- ${s.title} (${s.isCompleted ? 'Done' : 'Pending'})`).join('\n')
        : 'No subtasks'
      }

Here are the user's other active tasks for context to determine relative priority:
${activeTasksContext || 'No other active tasks.'}

Assign a priority based on urgency, importance, and relative workload. Return your suggestion in a structured JSON object with the keys "priority" and "reason". Use exactly one of the priority values: "LOW", "MEDIUM", "HIGH", "URGENT".`;

    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-3.1-flash-lite',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: 'OBJECT',
            properties: {
              priority: {
                type: 'STRING',
                enum: ['LOW', 'MEDIUM', 'HIGH', 'URGENT'],
              },
              reason: {
                type: 'STRING',
              },
            },
            required: ['priority', 'reason'],
          },
        },
      });

      const responseText = response.text ? response.text.trim() : '';
      if (!responseText) {
        throw new Error('Empty response from Gemini');
      }

      return JSON.parse(responseText);
    } catch (error) {
      this.logger.error('Failed to suggest task priority', error);
      return {
        priority: 'MEDIUM',
        reason: 'Failed to query AI auto-prioritization, defaulting to MEDIUM.',
      };
    }
  }

  // Dayloom Copilot Multi-Turn Chat with RAG over Notes & Agenda context
  async copilotChat(
    userId: string,
    messages: Array<{ role: 'user' | 'model' | 'assistant'; text: string }>,
  ) {
    try {
      const lastUserMsg = messages[messages.length - 1]?.text || '';
      let notesContext = '';
      let sources: any[] = [];

      if (lastUserMsg) {
        try {
          const queryEmbedding = await this.generateEmbedding(lastUserMsg);
          const queryEmbeddingStr = `[${queryEmbedding.join(',')}]`;
          const matchedNotes = await this.prisma.$queryRawUnsafe<any[]>(
            `SELECT id, title, content, summary, "createdAt", "updatedAt",
                    1 - (embedding <=> $1::vector) AS similarity
             FROM notes
             WHERE "userId" = $2 AND embedding IS NOT NULL
             ORDER BY embedding <=> $1::vector
             LIMIT 4`,
            queryEmbeddingStr,
            userId,
          );

          sources = matchedNotes.map((n) => ({
            id: n.id,
            title: n.title,
            similarity: Math.round(Number(n.similarity || 0) * 100) / 100,
          }));

          if (matchedNotes.length > 0) {
            notesContext = matchedNotes
              .map((n) => `- Note "${n.title}": ${n.summary || 'Content matches user prompt'}`)
              .join('\n');
          }
        } catch (e) {
          this.logger.warn('Copilot semantic notes pre-search skipped:', e);
        }
      }

      const todayStr = new Date().toISOString().split('T')[0];
      const systemInstruction = `You are Dayloom AI Copilot, an intelligent life operating system assistant.
You help the user manage their notes, tasks, agendas, and scheduling.
Today's Date: ${todayStr}

Relevant Notes retrieved from the user's Second Brain:
${notesContext || 'No relevant notes found for this question.'}

Be friendly, conversational, and direct. Use markdown formatting (bold text, bullet points).`;

      const prompt = `${systemInstruction}\n\nUser Question: ${lastUserMsg}`;

      const response = await this.ai.models.generateContent({
        model: 'gemini-3.1-flash-lite',
        contents: prompt,
      });

      const responseText = response.text ? response.text.trim() : 'I received your message.';

      return {
        text: responseText,
        sources,
      };
    } catch (error) {
      this.logger.error('Copilot chat failed:', error);
      throw new HttpException('Copilot chat processing failed.', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  // Generates or retrieves cached Daily Productivity Briefing for Dashboard
  async generateDailySummary(userId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const existing = await this.prisma.productivitySummary.findUnique({
      where: {
        userId_date: {
          userId,
          date: today,
        },
      },
    });

    if (existing) {
      return { summary: existing.summary, cached: true };
    }

    const [completedTasks, pendingTasks] = await Promise.all([
      this.prisma.task.findMany({
        where: {
          userId,
          isCompleted: true,
          updatedAt: { gte: today },
        },
        select: { title: true, priority: true },
      }),
      this.prisma.task.findMany({
        where: {
          userId,
          isCompleted: false,
        },
        select: { title: true, priority: true },
        take: 5,
      }),
    ]);

    const prompt = `Generate a short, inspiring Daily Briefing for a user of the Dayloom app.
Summary stats:
- Tasks completed today: ${completedTasks.length} (${completedTasks.map((t) => t.title).join(', ') || 'None yet'})
- Upcoming pending tasks: ${pendingTasks.length} (${pendingTasks.map((t) => t.title).join(', ') || 'None'})

Format your response as a short Markdown summary (2-3 bullet points max, plus 1 short motivational sentence at the end). Do not prefix with "Here is your summary".`;

    let summaryText = '';
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-3.1-flash-lite',
        contents: prompt,
      });
      summaryText = response.text ? response.text.trim() : 'Great start to your day!';
    } catch (e) {
      summaryText = `• Tasks completed today: ${completedTasks.length}\n• Pending active tasks: ${pendingTasks.length}\n\nKeep pushing forward towards your goals!`;
    }

    const saved = await this.prisma.productivitySummary.upsert({
      where: {
        userId_date: {
          userId,
          date: today,
        },
      },
      update: { summary: summaryText },
      create: {
        userId,
        date: today,
        summary: summaryText,
      },
    });

    return { summary: saved.summary, cached: false };
  }

  // Generates smart contextual recommendations for Dashboard
  async getSmartRecommendations(userId: string) {
    const urgentTasks = await this.prisma.task.findMany({
      where: {
        userId,
        isCompleted: false,
        priority: { in: ['HIGH', 'URGENT'] },
      },
      take: 3,
      select: { id: true, title: true, priority: true, dueDate: true },
    });

    if (urgentTasks.length === 0) {
      return [
        {
          id: 'rec-1',
          type: 'TIP',
          message: 'All priority tasks are clear! Take time to organize notes or plan ahead.',
        },
      ];
    }

    return urgentTasks.map((t, idx) => ({
      id: `rec-${idx + 1}`,
      taskId: t.id,
      type: t.priority === 'URGENT' ? 'URGENT_TASK' : 'HIGH_PRIORITY',
      message: `Priority Focus: "${t.title}" ${t.dueDate ? `due ${new Date(t.dueDate).toLocaleDateString()}` : ''}`,
    }));
  }

  // Decomposes a task title into structured subtasks
  async decomposeTask(title: string, description?: string) {
    const prompt = `Decompose the following high-level task into 3-5 concise, actionable subtasks:
Task Title: "${title}"
Task Description: "${description || 'None'}"

Return ONLY a JSON array of objects with a "title" property for each subtask.
Example: [{"title": "Subtask 1"}, {"title": "Subtask 2"}]`;

    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-3.1-flash-lite',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        },
      });
      const text = response.text ? response.text.trim() : '[]';
      const parsed = JSON.parse(text);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      this.logger.error('Failed to decompose task:', error);
      return [
        { title: 'Research requirement' },
        { title: 'Draft initial execution plan' },
        { title: 'Review and finalize' },
      ];
    }
  }
}


