import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEnum,
  IsDateString,
  IsArray,
  IsBoolean,
  IsInt,
} from 'class-validator';
import { TaskStatus, TaskPriority, RecurrencePattern } from '@repo/db';

export class UpdateTaskDto {
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsEnum(TaskStatus)
  @IsOptional()
  status?: TaskStatus;

  @IsEnum(TaskPriority)
  @IsOptional()
  priority?: TaskPriority;

  @IsDateString()
  @IsOptional()
  dueDate?: string;

  @IsBoolean()
  @IsOptional()
  isCompleted?: boolean;

  // @IsInt()
  // @IsOptional()
  // position?: number;

  @IsString()
  @IsOptional()
  categoryId?: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  tagIds?: string[];

  @IsEnum(RecurrencePattern)
  @IsOptional()
  recurrencePattern?: RecurrencePattern;

  @IsDateString()
  @IsOptional()
  recurrenceEnd?: string;

  @IsString()
  @IsOptional()
  aiPrioritizationReason?: string;
}
