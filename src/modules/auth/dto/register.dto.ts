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

  @ApiProperty({
    description: 'El número de teléfono del usuario. Este campo es opcional.',
    example: '+1234567890',
    type: String,
    required: false, 
  })

  @IsPhoneNumber()
  @IsOptional()
  phone?: string;

  @ApiProperty({
    description: 'El rol del usuario. Este campo es opcional y puede ser "client", "admin" o "courier".',
    example: 'client',
    type: String,
    required: false, 
    enum: ['client', 'admin', 'courier'], 
  })
  @IsOptional()
  @IsIn(['client', 'admin', 'courier'])
  role?: string;
}
