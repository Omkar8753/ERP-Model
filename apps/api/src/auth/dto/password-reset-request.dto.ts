import { ApiProperty } from "@nestjs/swagger";
import { IsEmail } from "class-validator";

export class PasswordResetRequestDto {
  @ApiProperty({ example: "you@company.com" })
  @IsEmail()
  email!: string;
}
