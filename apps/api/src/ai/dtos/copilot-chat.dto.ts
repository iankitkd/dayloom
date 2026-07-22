import { IsArray } from "class-validator";
import { CopilotChatMessageDto } from "./copilot-chat-message.dto";

export class CopilotChatDto {
  @IsArray()
  messages: CopilotChatMessageDto[];
}