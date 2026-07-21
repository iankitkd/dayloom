import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { AiService } from '@/ai/ai.service';
import { CreateTaskDto } from './dtos/create-task.dto';
import { UpdateTaskDto } from './dtos/update-task.dto';
import { RecurrencePattern, TaskStatus } from '@repo/db';
// import { CalendarService } from '@/calendar/calendar.service';

@Injectable()
export class TasksService {
  constructor(
    private prisma: PrismaService,
    private aiService: AiService,
    // private calendarService: CalendarService,
  ) { }

  async findAll(
    userId: string,
    filters: {
      status?: string;
      priority?: string;
      categoryId?: string;
      search?: string;
    },
  ) {
    return this.prisma.task.findMany({
      where: {
        userId,
        ...(filters.status ? { status: filters.status as any } : {}),
        ...(filters.priority ? { priority: filters.priority as any } : {}),
        ...(filters.categoryId ? { categoryId: filters.categoryId === 'null' ? null : filters.categoryId } : {}),
        ...(filters.search
          ? {
            OR: [
              { title: { contains: filters.search, mode: 'insensitive' } },
              { description: { contains: filters.search, mode: 'insensitive' } },
            ],
          }
          : {}),
      },
      include: {
        category: true,
        tags: true,
        subtasks: {
          orderBy: { createdAt: 'asc' },
        },
      },
      orderBy: [
        // { position: 'asc' },
        { createdAt: 'desc' },
      ],
    });
  }

  async findOne(id: string, userId: string) {
    const task = await this.prisma.task.findFirst({
      where: { id, userId },
      include: {
        category: true,
        tags: true,
        subtasks: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!task) {
      throw new NotFoundException(`Task with ID ${id} not found.`);
    }

    return task;
  }

  async create(userId: string, dto: CreateTaskDto) {
    // Determine position in the column
    const statusVal = dto.status || TaskStatus.TODO;
    const taskCount = await this.prisma.task.count({
      where: { userId, status: statusVal },
    });

    const task = await this.prisma.task.create({
      data: {
        userId,
        title: dto.title,
        description: dto.description,
        status: statusVal,
        isCompleted: statusVal === TaskStatus.DONE,
        priority: dto.priority,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
        recurrencePattern: dto.recurrencePattern,
        recurrenceEnd: dto.recurrenceEnd ? new Date(dto.recurrenceEnd) : null,
        position: taskCount,
        ...(dto.categoryId ? { categoryId: dto.categoryId } : {}),
        ...(dto.tagIds && dto.tagIds.length > 0
          ? {
            tags: {
              connect: dto.tagIds.map((id) => ({ id })),
            },
          }
          : {}),
        ...(dto.subtasks && dto.subtasks.length > 0
          ? {
            subtasks: {
              createMany: {
                data: dto.subtasks.map((s) => ({ title: s.title })),
              },
            },
          }
          : {}),
      },
      include: {
        category: true,
        tags: true,
        subtasks: true,
      },
    });

    // not writing events in google calender right now

    // if (task.dueDate) {
    //   this.calendarService.createGoogleEvent(userId, task.id)
    //     .catch((err) => console.error('Error syncing task creation to Google Calendar:', err));
    // }

    return task;
  }

  async update(id: string, userId: string, dto: UpdateTaskDto) {
    const existing = await this.findOne(id, userId);

    const updateData: any = {};
    if (dto.title !== undefined) updateData.title = dto.title;
    if (dto.description !== undefined) updateData.description = dto.description;
    if (dto.status !== undefined) updateData.status = dto.status;
    if (dto.priority !== undefined) updateData.priority = dto.priority;
    if (dto.dueDate !== undefined) updateData.dueDate = dto.dueDate ? new Date(dto.dueDate) : null;
    if (dto.isCompleted !== undefined) updateData.isCompleted = dto.isCompleted;
    // if (dto.position !== undefined) updateData.position = dto.position;
    if (dto.recurrencePattern !== undefined) updateData.recurrencePattern = dto.recurrencePattern;
    if (dto.recurrenceEnd !== undefined) updateData.recurrenceEnd = dto.recurrenceEnd ? new Date(dto.recurrenceEnd) : null;

    // Synchronize status and isCompleted:
    if (dto.status === TaskStatus.DONE) {
      updateData.isCompleted = true;
    } else if (dto.status !== undefined) {
      updateData.isCompleted = false;
    } else if (dto.isCompleted === true) {
      updateData.status = TaskStatus.DONE;
    } else if (dto.isCompleted === false) {
      const currentStatus = dto.status !== undefined ? dto.status : existing.status;
      if (currentStatus === TaskStatus.DONE) {
        updateData.status = TaskStatus.TODO;
      }
    }

    if (dto.categoryId !== undefined) {
      updateData.category = dto.categoryId ? { connect: { id: dto.categoryId } } : { disconnect: true };
    }

    if (dto.tagIds !== undefined) {
      updateData.tags = {
        set: dto.tagIds.map((tid) => ({ id: tid })),
      };
    }

    // Handle drag and drop status/position updates
    // if (dto.status !== undefined && dto.status !== existing.status) {
    //   // Re-order position of other tasks in the old status column
    //   await this.prisma.task.updateMany({
    //     where: {
    //       userId,
    //       status: existing.status,
    //       position: { gt: existing.position },
    //     },
    //     data: {
    //       position: { decrement: 1 },
    //     },
    //   });

    //   // Place at the bottom of the new status column if position isn't specified
    //   if (dto.position === undefined) {
    //     const count = await this.prisma.task.count({
    //       where: { userId, status: dto.status },
    //     });
    //     updateData.position = count;
    //   }
    // }

    const updatedTask = await this.prisma.task.update({
      where: { id },
      data: updateData,
      include: {
        category: true,
        tags: true,
        subtasks: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    // not writing events in google calender right now

    // if (updatedTask.dueDate) {
    //   this.calendarService.updateGoogleEvent(userId, updatedTask.id)
    //     .catch((err) => console.error('Error syncing task update to Google Calendar:', err));
    // } else if (existing.googleEventId) {
    //   this.calendarService.deleteGoogleEvent(userId, existing.googleEventId)
    //     .catch((err) => console.error('Error deleting Google Calendar event:', err));

    //   // Clear reference locally since due date was removed
    //   await this.prisma.task.update({
    //     where: { id: updatedTask.id },
    //     data: { googleEventId: null },
    //   });
    // }

    // Check if task was completed, and is a recurring task
    if (
      dto.isCompleted === true &&
      existing.isCompleted === false &&
      updatedTask.recurrencePattern !== RecurrencePattern.NONE
    ) {
      await this.spawnNextRecurringTask(updatedTask);
    }

    return updatedTask;
  }

  async remove(id: string, userId: string) {
    const task = await this.findOne(id, userId);

    // Decrement positions of subsequent tasks in the same status column
    await this.prisma.task.updateMany({
      where: {
        userId,
        status: task.status,
        position: { gt: task.position },
      },
      data: {
        position: { decrement: 1 },
      },
    });

    // not writing events in google calender right now

    // if (task.googleEventId) {
    //   this.calendarService.deleteGoogleEvent(userId, task.googleEventId)
    //     .catch((err) => console.error('Error deleting Google Calendar event:', err));
    // }

    return this.prisma.task.delete({
      where: { id },
    });
  }

  // Spawns the next occurrence of a recurring task
  private async spawnNextRecurringTask(task: any) {
    const currentDueDate = task.dueDate ? new Date(task.dueDate) : new Date();
    let nextDueDate = new Date(currentDueDate);

    switch (task.recurrencePattern) {
      case RecurrencePattern.DAILY:
        nextDueDate.setDate(nextDueDate.getDate() + 1);
        break;
      case RecurrencePattern.WEEKLY:
        nextDueDate.setDate(nextDueDate.getDate() + 7);
        break;
      case RecurrencePattern.MONTHLY:
        nextDueDate.setMonth(nextDueDate.getMonth() + 1);
        break;
      default:
        return; // RecurrencePattern.NONE
    }

    // Check if we hit the recurrence end date
    if (task.recurrenceEnd && nextDueDate > new Date(task.recurrenceEnd)) {
      return; // Stop recurring
    }

    // Create the next task instance
    const newPosition = await this.prisma.task.count({
      where: { userId: task.userId, status: TaskStatus.TODO },
    });

    await this.prisma.task.create({
      data: {
        userId: task.userId,
        title: task.title,
        description: task.description,
        status: TaskStatus.TODO,
        priority: task.priority,
        dueDate: nextDueDate,
        recurrencePattern: task.recurrencePattern,
        recurrenceEnd: task.recurrenceEnd,
        position: newPosition,
        categoryId: task.categoryId,
        tags: {
          connect: task.tags.map((t: any) => ({ id: t.id })),
        },
        subtasks: {
          createMany: {
            data: task.subtasks.map((s: any) => ({
              title: s.title,
              isCompleted: false,
            })),
          },
        },
      },
    });
  }

  // Subtask CRUD operations
  async addSubtask(taskId: string, userId: string, title: string) {
    await this.findOne(taskId, userId); // verify ownership
    return this.prisma.subtask.create({
      data: {
        taskId,
        title,
        isCompleted: false,
      },
    });
  }

  async updateSubtask(
    taskId: string,
    subtaskId: string,
    userId: string,
    dto: { title?: string; isCompleted?: boolean },
  ) {
    await this.findOne(taskId, userId); // verify ownership
    const subtask = await this.prisma.subtask.findFirst({
      where: { id: subtaskId, taskId },
    });
    if (!subtask) {
      throw new NotFoundException(`Subtask ${subtaskId} not found for Task ${taskId}`);
    }

    return this.prisma.subtask.update({
      where: { id: subtaskId },
      data: {
        ...(dto.title !== undefined ? { title: dto.title } : {}),
        ...(dto.isCompleted !== undefined ? { isCompleted: dto.isCompleted } : {}),
      },
    });
  }

  async deleteSubtask(taskId: string, subtaskId: string, userId: string) {
    await this.findOne(taskId, userId); // verify ownership
    const subtask = await this.prisma.subtask.findFirst({
      where: { id: subtaskId, taskId },
    });
    if (!subtask) {
      throw new NotFoundException(`Subtask ${subtaskId} not found for Task ${taskId}`);
    }

    return this.prisma.subtask.delete({
      where: { id: subtaskId },
    });
  }

  // AI Auto-Prioritization using Gemini
  async aiPrioritize(taskId: string, userId: string) {
    const task = await this.findOne(taskId, userId);

    // Fetch other active tasks of the user for relative priority context
    const activeTasks = await this.prisma.task.findMany({
      where: {
        userId,
        isCompleted: false,
        id: { not: taskId },
      },
      select: {
        title: true,
        priority: true,
      },
      take: 10,
    });

    const activeTasksContext = activeTasks
      .map((t) => `- "${t.title}" (Priority: ${t.priority})`)
      .join('\n');

    // Query AI service to prioritize task
    const aiResult = await this.aiService.suggestTaskPriority(task, activeTasksContext);

    // Update task with recommendation
    const updated = await this.prisma.task.update({
      where: { id: taskId },
      data: {
        priority: aiResult.priority,
        aiPrioritizationReason: aiResult.reason,
      },
      include: {
        category: true,
        tags: true,
        subtasks: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    return updated;
  }
}
