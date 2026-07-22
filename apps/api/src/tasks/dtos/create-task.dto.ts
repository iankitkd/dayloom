import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEnum,
  IsDateString,
  IsArray,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { TaskStatus, TaskPriority, RecurrencePattern } from '@repo/db';

class NestedSubtaskDto {
  @IsString()
  @IsNotEmpty()
  title: string;
}

export class CreateTaskDto {
  @IsString()
  @IsNotEmpty()
  title: string;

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

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => NestedSubtaskDto)
  @IsOptional()
  subtasks?: NestedSubtaskDto[];

  @IsString()
  @IsOptional()
  aiPrioritizationReason?: string;
}
