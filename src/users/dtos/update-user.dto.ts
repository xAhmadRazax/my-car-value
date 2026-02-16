import { IsString, IsOptional, IsEmail } from 'class-validator';
export class UpdateUser {
  @IsEmail()
  @IsOptional()
  email: string;

  @IsString()
  @IsOptional()
  password: string;
}
