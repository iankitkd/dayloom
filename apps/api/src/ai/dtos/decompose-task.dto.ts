import { IsNotEmpty, IsOptional, IsString } from "class-validator";

export class DecomposeTaskDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsOptional()
  description?: string;
}