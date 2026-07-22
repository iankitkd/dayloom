import { IsNotEmpty, IsString } from "class-validator";

export class ConnectGoogleDto {
  @IsString()
  @IsNotEmpty()
  serverAuthCode: string;
}