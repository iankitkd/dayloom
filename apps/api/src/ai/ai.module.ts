import { Module, Global, forwardRef } from '@nestjs/common';
import { AiService } from './ai.service';
import { AiController } from './ai.controller';
import { CopilotService } from './copilot.service';
import { CopilotToolHandler } from './tools/copilot-tool-handler';
import { PrismaModule } from '@/prisma/prisma.module';
import { CalendarModule } from '@/calendar/calendar.module';
import { NotesModule } from '@/notes/notes.module';
import { TasksModule } from '@/tasks/tasks.module';

@Global()
@Module({
  imports: [
    PrismaModule,
    CalendarModule,
    forwardRef(() => NotesModule),
    forwardRef(() => TasksModule),
  ],
  controllers: [AiController],
  providers: [AiService, CopilotService, CopilotToolHandler],
  exports: [AiService, CopilotService, CopilotToolHandler],
})
export class AiModule {}
