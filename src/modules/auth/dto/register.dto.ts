/* eslint-disable prettier/prettier */

import {
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsPhoneNumber,
  MinLength,
} from 'class-validator';

export class RegisterDto {
  @IsEmail()
  email!: string;

  @IsNotEmpty()
  @MinLength(6)
  password!: string;

  @IsNotEmpty()
  firstName!: string;

  @IsNotEmpty()
  lastName!: string;

  @IsPhoneNumber()
  phone?: string; // opcional

  @IsNotEmpty()
  @IsIn(['cliente', 'admin', 'courier'])
  role?: string;
}
