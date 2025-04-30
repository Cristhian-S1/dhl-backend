/* eslint-disable prettier/prettier */

import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, MinLength, IsOptional, IsIn, IsPhoneNumber } from 'class-validator';

export class RegisterDto {
  @ApiProperty({
    description: 'El email del usuario. Debe ser un email válido.',
    example: 'juan.perez@example.com',
    type: String,
  })
  @IsEmail()
  email!: string;

  @ApiProperty({
    description: 'La contraseña del usuario. Debe ser al menos de 6 caracteres.',
    example: '12345678',
    type: String,
  })
  @IsNotEmpty()
  @MinLength(6)
  password!: string;

  @ApiProperty({
    description: 'El primer nombre del usuario.',
    example: 'Juan',
    type: String,
  })
  @IsNotEmpty()
  firstName!: string;

  @ApiProperty({
    description: 'El apellido del usuario.',
    example: 'Pérez',
    type: String,
  })
  @IsNotEmpty()
  lastName!: string;

  @IsPhoneNumber()
  @IsNotEmpty()
  phone!: string;

  @IsOptional() // Esto hace que sea opcional
  @IsIn(['client', 'courier', 'admin']) // Solo valores válidos
  role?: string; // Si no se pasa, se asigna 'client' por defecto en la entidad
}
