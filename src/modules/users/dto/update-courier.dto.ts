/* eslint-disable prettier/prettier */
import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsOptional,
  IsString,
  MinLength,
  IsPhoneNumber,
} from 'class-validator';

export class UpdateCourierDto {
  @ApiProperty({
    description:
      'El email del repartidor. Si se incluye, debe ser un nuevo y único email diferente al anterior.',
    example: 'nuevo.email@example.com',
    type: String,
    required: false,
  })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty({
    description:
      'El primer nombre del repartidor. Si se incluye, debe ser un nuevo y distinto nombre al anterior.',
    example: 'Carlos',
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  firstName?: string;

  @ApiProperty({
    description:
      'El apellido del repartidor. Si se incluye, debe ser un nuevo y distinto apellido al anterior.',
    example: 'González',
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  lastName?: string;

  @ApiProperty({
    description:
      'La nueva contraseña del repartidor. Debe ser diferente a la anterior y tener al menos 8 caracteres.',
    example: 'nuevaContraseña123',
    type: String,
    required: false,
  })
  @IsOptional()
  @MinLength(8)
  password?: string;

  @ApiProperty({
    description:
      'El número de teléfono del repartidor. Si se incluye, debe ser un nuevo y distinto número al anterior.',
    example: '+9876543210',
    type: String,
    required: false,
  })
  @IsOptional()
  @IsPhoneNumber()
  @IsString()
  phone?: string;
}
