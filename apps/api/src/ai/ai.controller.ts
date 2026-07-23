import { Controller, Post, Get, Body, Query, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { AiService } from './ai.service';
import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';
import { GetUser } from '@/auth/decorators/get-user.decorator';
import { TaskAnalysisDto } from './dtos/task-analysis.dto';
import { CopilotChatDto } from './dtos/copilot-chat.dto';
import { CopilotService } from './copilot.service';

@Controller('ai')
@UseGuards(JwtAuthGuard)
@Throttle({ ai: {} })
export class AiController {
  constructor(
    private readonly aiService: AiService,
    private readonly copilotService: CopilotService,
  ) { }

  @Post('chat')
  async chatCopilot(
    @GetUser('id') userId: string,
    @Body() dto: CopilotChatDto,
  ) {
    return this.copilotService.chat(userId, dto.messages);
  }

  @Get('productivity-summary')
  async getDailySummary(
    @GetUser('id') userId: string,
    @Query('force') force?: string,
  ) {
    return this.aiService.generateDailySummary(userId, force === 'true');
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
