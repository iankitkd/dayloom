import { IsArray } from "class-validator";
import { AIChatMessageDto } from "./ai-chat-message.dto";

export class AIChatDto {
  @IsArray()
  messages: AIChatMessageDto[];
}