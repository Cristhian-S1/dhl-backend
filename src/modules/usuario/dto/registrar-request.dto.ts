/* eslint-disable prettier/prettier */
import {
  IsDate,
  IsEmail,
  IsNotEmpty,
  IsNumber,
  IsString,
  IsStrongPassword,
} from 'class-validator';
import { Type } from 'class-transformer';

export class RegistrarUsuarioRequestDto {
  @IsNotEmpty()
  @IsString()
  nombre: string;

  @IsNotEmpty()
  @IsString()
  apellido: string;

  @IsNotEmpty()
  @IsNumber()
  telefono: number;

  @IsNotEmpty()
  @Type(() => Date) //Transformacion de tipo
  @IsDate()
  fechaNacimiento: Date;

  @IsNotEmpty()
  @IsString()
  @IsEmail()
  email: string;

  @IsNotEmpty()
  @IsString()
  @IsStrongPassword()
  contrasena: string;
}
