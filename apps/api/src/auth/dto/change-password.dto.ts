import { ApiProperty } from "@nestjs/swagger";
import { IsString, MinLength, NotEquals } from "class-validator";

export class ChangePasswordDto {
  @ApiProperty({ minLength: 12 })
  @IsString()
  @MinLength(12)
  @NotEquals("password")
  newPassword!: string;
}
