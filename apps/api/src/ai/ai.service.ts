import { Injectable, Logger, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenAI } from '@google/genai';

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private readonly ai: GoogleGenAI;

  constructor(private configService: ConfigService) {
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
- Subtasks: ${
      task.subtasks && task.subtasks.length > 0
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
}

