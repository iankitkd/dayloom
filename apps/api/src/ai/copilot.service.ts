import { Injectable, Logger, HttpException, HttpStatus } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { GoogleGenAI } from "@google/genai";
import { CopilotToolHandler } from "./tools/copilot-tool-handler";
import { copilotTools } from "./tools/copilot-tools";

@Injectable()
export class CopilotService {
  private readonly logger = new Logger(CopilotService.name);
  private readonly ai: GoogleGenAI;

  constructor(
    private readonly configService: ConfigService,
    private readonly toolHandler: CopilotToolHandler
  ) {
    const apiKey = this.configService.get<string>("GEMINI_API_KEY") || "";
    if (!apiKey) {
      this.logger.warn("GEMINI_API_KEY is not configured in .env. Copilot features will fail.");
    }
    this.ai = new GoogleGenAI({ apiKey });
  }

  /**
   * Multi-turn Copilot Agent loop using Native Gemini Tool Calling & Sliding History.
   */
  async chat(
    userId: string,
    messages: Array<{ role: "user" | "assistant"; text: string }>
  ) {
    try {
      // 1. Sliding Window History (Last 10 messages)
      const recentMessages = messages.slice(-10);
      const lastUserMsg =
        [...recentMessages].reverse().find((m) => m.role === "user")?.text || "";

      const todayStr = new Date().toISOString().split("T")[0];
      const systemInstruction = `You are Dayloom AI Copilot, an intelligent life operating system assistant.
You help the user manage their notes, tasks, calendar agendas, and workspace scheduling.
Today's Date: ${todayStr}

Guidelines:
- You have tools available to search notes, fetch active tasks, view calendar agendas, or create tasks and notes.
- Use tools ONLY when necessary to retrieve workspace information or perform requested actions.
- For general questions or greetings, respond directly without calling tools (0 DB queries).
- Keep responses friendly, conversational, direct, and formatted nicely in Markdown (bolding, bullet points).`;

      const historyStr = recentMessages
        .map((m) => `${m.role === "user" ? "User" : "Assistant"}: ${m.text}`)
        .join("\n\n");

      const prompt = `${systemInstruction}\n\nConversation History:\n${historyStr}\n\nAssistant:`;

      // 2. Call Gemini with Tool Declarations
      const response = await this.ai.models.generateContent({
        model: "gemini-3.1-flash-lite",
        contents: prompt,
        config: {
          tools: copilotTools,
        },
      });

      // 3. Inspect if Gemini issued a tool call
      let responseText = "";
      let sources: Array<{ id: string; title: string; similarity: number }> = [];

      const candidate = response.candidates?.[0];
      const functionCalls = candidate?.content?.parts?.filter(
        (part: any) => part.functionCall
      );

      if (functionCalls && functionCalls.length > 0) {
        const toolOutputs: Array<{ name: string; output: any }> = [];

        // Execute all tool calls requested by Gemini
        for (const callPart of functionCalls) {
          const fc = callPart.functionCall;
          if (!fc || !fc.name) continue;

          const toolResult = await this.toolHandler.executeTool(
            userId,
            fc.name,
            (fc.args as Record<string, any>) || {}
          );

          if (toolResult.sources) {
            sources = [...sources, ...toolResult.sources];
          }

          toolOutputs.push({
            name: fc.name,
            output: toolResult.output,
          });
        }

        // Single follow up with Gemini sending all combined tool outputs
        const toolResultsText = toolOutputs
          .map(
            (t) =>
              `[Tool Executed]: "${t.name}"\n[Tool Output]: ${JSON.stringify(t.output)}`
          )
          .join("\n\n");

        const followUpPrompt = `${prompt}\n\n${toolResultsText}\n\nNow, provide a helpful, comprehensive, and direct Markdown response to the user based on these tool results:`;

        const followUpResponse = await this.ai.models.generateContent({
          model: "gemini-3.1-flash-lite",
          contents: followUpPrompt,
        });

        responseText = followUpResponse.text
          ? followUpResponse.text.trim()
          : `Actions executed successfully.`;
      } else {
        // Direct answer (no tool needed)
        responseText = response.text
          ? response.text.trim()
          : "I am ready to help you with your tasks, notes, and schedule.";
      }

      return {
        text: responseText,
        sources,
      };
    } catch (error: any) {
      this.logger.error("Copilot chat failed:", error);
      throw new HttpException(
        "Copilot chat processing failed.",
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }
}
