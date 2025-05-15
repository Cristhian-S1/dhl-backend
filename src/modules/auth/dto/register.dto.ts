import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  MinLength,
  IsOptional,
  IsIn,
  IsPhoneNumber,
} from 'class-validator';

export class RegisterDto {
  @ApiProperty({
    description: 'El email del usuario. Debe ser un email válido.',
    example: 'juan.perez@example.com',
    type: String,
  })
  @IsEmail()
  email!: string;

  @ApiProperty({
    description:
      'La contraseña del usuario. Debe ser al menos de 6 caracteres.',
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
    description: 'El número de teléfono del usuario en formato internacional.',
    example: '+521234567890',
    type: String,
  })
  @IsPhoneNumber()
  @IsNotEmpty()
  phone!: string;

  @IsOptional()
  @IsIn(['client', 'courier', 'admin'])
  role!: string;

  @IsOptional()
  isActive!: boolean;

}
