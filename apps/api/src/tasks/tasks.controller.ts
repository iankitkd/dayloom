import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Query,
  Body,
  UseGuards,
} from '@nestjs/common';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dtos/create-task.dto';
import { UpdateTaskDto } from './dtos/update-task.dto';
import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';
import { GetUser } from '@/auth/decorators/get-user.decorator';
import { UpdateSubTaskDto } from './dtos/update-subtask.dto';

@Controller('tasks')
@UseGuards(JwtAuthGuard)
export class TasksController {
  constructor(private readonly tasksService: TasksService) { }

  @Get()
  async findAll(
    @GetUser('id') userId: string,
    @Query('status') status?: string,
    @Query('priority') priority?: string,
    @Query('categoryId') categoryId?: string,
    @Query('search') search?: string,
  ) {
    return this.tasksService.findAll(userId, {
      status,
      priority,
      categoryId,
      search,
    });
  }

  @Get(':id')
  async findOne(@GetUser('id') userId: string, @Param('id') id: string) {
    return this.tasksService.findOne(id, userId);
  }

  @Post()
  async create(@GetUser('id') userId: string, @Body() dto: CreateTaskDto) {
    return this.tasksService.create(userId, dto);
  }

  @Put(':id')
  async update(
    @GetUser('id') userId: string,
    @Param('id') id: string,
    @Body() dto: UpdateTaskDto,
  ) {
    return this.tasksService.update(id, userId, dto);
  }

  @Delete(':id')
  async remove(@GetUser('id') userId: string, @Param('id') id: string) {
    return this.tasksService.remove(id, userId);
  }

  @Post(':id/ai-prioritize')
  async aiPrioritize(@GetUser('id') userId: string, @Param('id') id: string) {
    return this.tasksService.aiPrioritize(id, userId);
  }


  // Quick subtask operations
  @Post(':id/subtasks')
  async addSubtask(
    @GetUser('id') userId: string,
    @Param('id') taskId: string,
    @Body('title') title: string,
  ) {
    return this.tasksService.addSubtask(taskId, userId, title);
  }

  @Put(':taskId/subtasks/:subtaskId')
  async updateSubtask(
    @GetUser('id') userId: string,
    @Param('taskId') taskId: string,
    @Param('subtaskId') subtaskId: string,
    @Body() dto: UpdateSubTaskDto,
  ) {
    return this.tasksService.updateSubtask(taskId, subtaskId, userId, dto);
  }

  @Delete(':taskId/subtasks/:subtaskId')
  async deleteSubtask(
    @GetUser('id') userId: string,
    @Param('taskId') taskId: string,
    @Param('subtaskId') subtaskId: string,
  ) {
    return this.tasksService.deleteSubtask(taskId, subtaskId, userId);
  }
}
