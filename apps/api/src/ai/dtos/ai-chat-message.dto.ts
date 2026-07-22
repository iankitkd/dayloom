import { IsArray, IsNotEmpty, IsOptional, IsString } from "class-validator";

export class AIChatMessageDto {
  @IsString()
  @IsNotEmpty()
  role: 'user' | 'model' | 'assistant';

  @IsString()
  @IsNotEmpty()
  text: string;

  @IsString()
  @IsOptional()
  id?: string;

  @IsArray()
  @IsOptional()
  sources?: any[];
}