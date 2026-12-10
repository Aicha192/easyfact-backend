import { IsNotEmpty, IsString, IsByteLength, MaxLength } from 'class-validator';

export class ResetPasswordDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(64)
  token!: string;

  @IsString()
  @IsNotEmpty()
  @IsByteLength(8, 72)
  password!: string;
}
