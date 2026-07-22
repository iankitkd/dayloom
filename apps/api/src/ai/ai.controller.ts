import { Controller, Post, Get, Body, UseGuards } from '@nestjs/common';
import { AiService } from './ai.service';
import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';
import { GetUser } from '@/auth/decorators/get-user.decorator';
import { TaskAnalysisDto } from './dtos/task-analysis.dto';
import { AIChatDto } from './dtos/ai-chat.dto';

@Controller('ai')
@UseGuards(JwtAuthGuard)
export class AiController {
  constructor(private readonly aiService: AiService) { }

  @Post('chat')
  async chatCopilot(
    @GetUser('id') userId: string,
    @Body() dto: AIChatDto,
  ) {
    return this.aiService.copilotChat(userId, dto.messages);
  }

  @Get('productivity-summary')
  async getDailySummary(@GetUser('id') userId: string) {
    return this.aiService.generateDailySummary(userId);
  }

  @Get('recommendations')
  async getRecommendations(@GetUser('id') userId: string) {
    return this.aiService.getSmartRecommendations(userId);
  }

  @Post('tasks/decompose')
  async decomposeTask(@Body() dto: TaskAnalysisDto) {
    return this.aiService.decomposeTask(dto.title, dto.description);
  }

  @Post('tasks/prioritize')
  async prioritizeTask(
    @GetUser('id') userId: string,
    @Body() dto: TaskAnalysisDto,
  ) {
    return this.aiService.suggestTaskPriority(userId, dto.title, dto.description);
  }
}
