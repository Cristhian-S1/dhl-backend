/* eslint-disable prettier/prettier */

import { IsEmail, IsOptional, IsString, MinLength } from 'class-validator';

export class UpdateCourierDto {
  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  firstName?: string;

  @IsOptional()
  @IsString()
  lastName?: string;

  @IsOptional()
  @MinLength(8)
  password?: string;

  @IsOptional()
  @IsString()
  phone?: string;
}
