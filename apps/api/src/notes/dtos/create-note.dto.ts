import { IsNotEmpty, IsString, IsDefined } from 'class-validator';

export class CreateNoteDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsDefined()
  content: any;
}
