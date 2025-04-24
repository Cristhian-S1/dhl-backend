/* eslint-disable prettier/prettier */

import { IsEmail, IsString, MinLength } from 'class-validator';

export class CreateCourierDto {
  @IsEmail()
  email!: string;

  @IsString()
  firstName!: string;

  @IsString()
  lastName!: string;

  @IsString()
  @MinLength(6)
  password!: string;

  @IsString()
  phone!: string;
}
