import { IsNotEmpty, IsOptional, IsString } from "class-validator";

export class TaskAnalysisDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsOptional()
  description?: string;
}