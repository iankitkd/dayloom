import { IsArray, IsNotEmpty, IsOptional, IsString } from "class-validator";

export class CopilotChatMessageDto {
  @IsString()
  @IsNotEmpty()
  role: 'user' | 'assistant';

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